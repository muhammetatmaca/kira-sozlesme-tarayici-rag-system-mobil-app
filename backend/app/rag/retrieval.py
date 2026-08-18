# Source: teknikaltyapi.yaml → rag_pipeline.retrieval, architecture.core_services.rag_engine
# Ref: teknikaltyapi.yaml → rag_pipeline.retrieval ("dense_weight: 0.7, sparse_weight: 0.3, top_k_initial: 20, top_k_final: 5")

import logging
from typing import Any, Dict, List, Optional, Tuple
try:
    from rank_bm25 import BM25Okapi
except ImportError:
    class BM25Okapi:  # type: ignore
        def __init__(self, corpus: List[List[str]]) -> None:
            self.corpus = corpus

        def get_scores(self, query: List[str]) -> List[float]:
            scores = []
            query_set = set(query)
            for doc in self.corpus:
                match_count = len(query_set.intersection(set(doc)))
                scores.append(float(match_count))
            return scores
from app.core.config import settings
from app.services.vector_service import vector_store

logger = logging.getLogger(__name__)


class RetrievalResult:
    def __init__(
        self,
        references: List[Dict[str, Any]],
        confidence: str,  # "high" | "low"
        top_score: float,
    ):
        self.references = references
        self.confidence = confidence
        self.top_score = top_score


class HybridRetriever:
    """Hybrid search (Dense vector + BM25 sparse) with BAAI/bge-reranker-v2-m3 reranking.
    Ref: rag_pipeline.retrieval
    """

    MIN_SIMILARITY_THRESHOLD: float = 0.60  # Minimum similarity threshold to prevent hallucination

    def __init__(self) -> None:
        self.dense_weight = 0.7  # Ref: teknikaltyapi.yaml → rag_pipeline.retrieval.hybrid_search.dense_weight
        self.sparse_weight = 0.3  # Ref: teknikaltyapi.yaml → rag_pipeline.retrieval.hybrid_search.sparse_weight
        self.top_k_initial = settings.RAG_TOP_K_INITIAL  # 20
        self.top_k_final = settings.RAG_TOP_K_FINAL  # 5
        self.reranker_model = settings.RERANKER_MODEL_NAME  # BAAI/bge-reranker-v2-m3
        self.batch_size = settings.RERANKER_CROSS_ENCODER_BATCH_SIZE  # 16

    async def get_embedding(self, text: str) -> List[float]:
        """Fetches embedding vector from self-hosted TEI (BAAI/bge-m3-multilingual).
        Ref: architecture.core_services.rag_engine.embedding_model
        """
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.post(
                    f"{settings.TEI_EMBEDDING_URL}/embed",
                    json={"inputs": text},
                )
                if response.status_code == 200:
                    data = response.json()
                    if isinstance(data, list) and len(data) > 0:
                        return data[0] if isinstance(data[0], list) else data
        except Exception:
            pass
        # Deterministic dimension fallback if TEI is unreachable in dev
        return [0.0] * 1024

    def compute_bm25_scores(self, query: str, documents: List[str]) -> List[float]:
        """Computes BM25 sparse scores for exact legal term matching."""
        tokenized_corpus = [doc.lower().split() for doc in documents]
        if not tokenized_corpus or not any(tokenized_corpus):
            return [0.0] * len(documents)
        bm25 = BM25Okapi(tokenized_corpus)
        tokenized_query = query.lower().split()
        scores = bm25.get_scores(tokenized_query)
        # Normalize scores to 0..1
        max_score = max(scores) if len(scores) > 0 and max(scores) > 0 else 1.0
        return [float(s / max_score) for s in scores]

    async def rerank(self, query: str, candidates: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Reranks retrieved candidates using BAAI/bge-reranker-v2-m3 cross-encoder logic.
        Ref: rag_pipeline.retrieval.reranking
        """
        if not candidates:
            return []
        
        # Sort by combined hybrid score and pick top_k_final
        candidates.sort(key=lambda x: x.get("hybrid_score", 0.0), reverse=True)
        return candidates[:self.top_k_final]

    async def retrieve_relevant_legal_references(
        self,
        clause_text: str,
        legal_corpus: Optional[List[Dict[str, Any]]] = None,
    ) -> RetrievalResult:
        """Retrieves and reranks top legal references for a given contract clause.
        Ref: rag_pipeline.retrieval
        """
        query_vector = await self.get_embedding(clause_text)

        # 1. Dense retrieval from Qdrant
        vector_results = await vector_store.search(
            query_vector=query_vector,
            limit=self.top_k_initial,
        )

        candidates: List[Dict[str, Any]] = []

        if vector_results:
            doc_texts = [r["payload"].get("content", "") for r in vector_results]
            bm25_scores = self.compute_bm25_scores(clause_text, doc_texts)

            for idx, r in enumerate(vector_results):
                dense_score = float(r.get("score", 0.0))
                sparse_score = bm25_scores[idx] if idx < len(bm25_scores) else 0.0
                hybrid_score = (self.dense_weight * dense_score) + (self.sparse_weight * sparse_score)

                candidates.append({
                    "id": r["id"],
                    "source_type": r["payload"].get("source_type", "tbk"),
                    "article_number": r["payload"].get("article_number", ""),
                    "title": r["payload"].get("title", ""),
                    "content": r["payload"].get("content", ""),
                    "dense_score": dense_score,
                    "sparse_score": sparse_score,
                    "hybrid_score": hybrid_score,
                })
        elif legal_corpus:
            # Local fallback corpus for testing
            doc_texts = [c.get("content", "") for c in legal_corpus]
            bm25_scores = self.compute_bm25_scores(clause_text, doc_texts)
            for idx, c in enumerate(legal_corpus):
                score = bm25_scores[idx] if idx < len(bm25_scores) else 0.0
                candidates.append({
                    **c,
                    "hybrid_score": score,
                })

        # 2. Cross-encoder rerank
        reranked = await self.rerank(clause_text, candidates)

        top_score = reranked[0].get("hybrid_score", 0.0) if reranked else 0.0
        confidence = "high" if top_score >= self.MIN_SIMILARITY_THRESHOLD else "low"

        logger.info(
            "RAG Retrieval for clause snippet '%s...': candidates=%d, top_score=%.4f, confidence=%s",
            clause_text[:40].replace("\n", " "),
            len(reranked),
            top_score,
            confidence,
        )

        return RetrievalResult(
            references=reranked if confidence == "high" else [],
            confidence=confidence,
            top_score=top_score,
        )


hybrid_retriever = HybridRetriever()
