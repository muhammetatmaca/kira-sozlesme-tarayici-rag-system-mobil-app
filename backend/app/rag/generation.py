# Source: teknikaltyapi.yaml → rag_pipeline.generation, rag_pipeline.retrieval, rag_pipeline.ingestion
# Ref: teknikaltyapi.yaml → rag_pipeline.generation ("structured_output_schema", "system_prompt_template")

import json
import logging
import time
from typing import Any, Dict, List, Set, Tuple
from app.rag.guardrails import guardrails
from app.rag.retrieval import hybrid_retriever
from app.schemas.clause_analysis import ClauseAnalysis
from app.schemas.contract import ContractClauseItem
from app.services.llm_service import llm_service

logger = logging.getLogger(__name__)

# VERBATIM System Prompt Template from YAML with Anti-Hallucination rules
# Ref: rag_pipeline.generation.system_prompt_template
SYSTEM_PROMPT_TEMPLATE = """Sen Türk Borçlar Kanunu ve kira hukuku uzmanı bir AI asistansın.
GÖREV: Verilen kira sözleşmesi maddesini analiz et, risk seviyesini belirle.
KURALLAR:
1. SADECE verilen legal_references içindeki kaynaklara atıf yap.
2. Atıf formatı: [Kaynak: {source_type} {article_number}]
3. Eğer kaynak bulamazsan "Yeterli yasal dayanak bulunamadı" yaz.
4. ASLA varsayımda bulunma, halüsinasyon görme.
5. Eğer retrieval sonucu boş veya güven skoru düşükse, ASLA genel/geçerli bir madde uydurma. Kullanıcıya metnin okunamadığını veya eşleşme bulunamadığını açıkça belirt.
6. Çıktıyı MUTLAKA verilen JSON şemasına uygun ver.
7. Kullanıcıya hukuki tavsiye VERME, sadece bilgilendirme yap."""


class LegalRAGEngine:
    """Orchestrates ingestion, retrieval, prompt construction, LLM generation and guardrail validation.
    Ref: architecture.core_services.rag_engine, rag_pipeline
    """

    async def analyze_clause(
        self,
        clause: ContractClauseItem,
        legal_corpus: List[Dict[str, Any]],
    ) -> Tuple[ClauseAnalysis, str, int]:
        """Analyzes a single contract clause against retrieved legal references."""
        # 1. PII Redaction before processing
        clean_text = guardrails.redact_pii(clause.text)

        # 2. Hybrid Retrieval + Rerank with similarity threshold check
        retrieval_res = await hybrid_retriever.retrieve_relevant_legal_references(
            clause_text=clean_text,
            legal_corpus=legal_corpus,
        )

        clause_id = clause.clause_number or "1"

        # Check if retrieval confidence is low or references are empty
        if retrieval_res.confidence == "low" or not retrieval_res.references:
            logger.warning(
                "Low retrieval confidence (score=%.4f) for clause %s. Returning explicit no-match explanation.",
                retrieval_res.top_score,
                clause_id,
            )
            fallback_analysis = ClauseAnalysis(
                clause_id=clause_id,
                risk_level="warning",
                risk_score=50,
                plain_language_explanation="Bu madde için yeterli yasal dayanak bulunamadı. Sözleşme metni okunamadı veya ilgili kanun maddesi veritabanında eşleşmedi. Lütfen dosyanızı PDF/.docx olarak tekrar yükleyin veya avukata danışın.",
                legal_references=[],
                suggested_revision=None,
                confidence=0.3,
                citations_verified=False,
            )
            return fallback_analysis, "no-retrieval-match", 0

        valid_ids: Set[str] = {str(r["id"]) for r in retrieval_res.references}

        # 3. Construct Prompt with Retrieved References
        refs_formatted = "\n\n".join([
            f"ID: {r['id']}\nKaynak: {r.get('source_type', 'tbk')} {r.get('article_number', '')}\nBaşlık: {r.get('title', '')}\nİçerik: {r.get('content', '')}"
            for r in retrieval_res.references
        ])

        user_prompt = f"""Analiz Edilecek Sözleşme Maddesi:
{clean_text}

Mevcut Yasal Referanslar (legal_references):
{refs_formatted}
"""

        # 4. LLM Generation
        llm_result = await llm_service.generate_structured(
            system_prompt=SYSTEM_PROMPT_TEMPLATE,
            user_prompt=user_prompt,
            schema_class=ClauseAnalysis,
        )

        raw_dict = llm_result.raw_json
        raw_dict["clause_id"] = clause_id

        # 5. Guardrail Verifications
        is_tone_ok, _ = guardrails.check_tone(raw_dict.get("plain_language_explanation", ""))
        if not is_tone_ok:
            raw_dict["plain_language_explanation"] = (
                "Bu madde yasal sınırlar ve kira hukuku mevzuatı çerçevesinde değerlendirilmelidir."
            )

        citations_verified = guardrails.verify_citations(
            ClauseAnalysis.model_validate(raw_dict),
            valid_ids,
        )
        raw_dict["citations_verified"] = citations_verified

        analysis_obj = ClauseAnalysis.model_validate(raw_dict)
        return analysis_obj, llm_result.model_used, llm_result.tokens_used


rag_engine = LegalRAGEngine()
