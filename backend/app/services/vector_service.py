# Source: teknikaltyapi.yaml → architecture.core_services.rag_engine.vector_db, infrastructure.environments

from typing import Any, Dict, List, Optional
try:
    from qdrant_client import AsyncQdrantClient
    from qdrant_client.http import models as qmodels
except ImportError:
    AsyncQdrantClient = None  # type: ignore
    qmodels = None  # type: ignore
from app.core.config import settings


class VectorStoreService:
    """Async client interface for Qdrant vector database.
    Ref: architecture.core_services.rag_engine.vector_db ("Qdrant Cloud (Turkey/EU Region)")
    """

    def __init__(self) -> None:
        if AsyncQdrantClient:
            self.client = AsyncQdrantClient(
                host=settings.QDRANT_HOST,
                port=settings.QDRANT_PORT,
                grpc_port=settings.QDRANT_GRPC_PORT,
                api_key=settings.QDRANT_API_KEY,
                prefer_grpc=settings.QDRANT_PREFER_GRPC,
            )
        else:
            self.client = None
        self.collection_name = settings.QDRANT_COLLECTION_NAME

    async def ensure_collection(self, vector_size: int = 1024) -> None:
        """Ensures the legal_references collection exists with cosine distance."""
        collections = await self.client.get_collections()
        exists = any(c.name == self.collection_name for c in collections.collections)
        if not exists:
            await self.client.create_collection(
                collection_name=self.collection_name,
                vectors_config=qmodels.VectorParams(
                    size=vector_size,
                    distance=qmodels.Distance.COSINE,
                ),
            )

    async def search(
        self,
        query_vector: List[float],
        limit: int = 20,
        filters: Optional[Dict[str, Any]] = None,
    ) -> List[Dict[str, Any]]:
        """Performs dense vector similarity search."""
        query_filter = None
        if filters:
            conditions = []
            for k, v in filters.items():
                conditions.append(
                    qmodels.FieldCondition(key=k, match=qmodels.MatchValue(value=v))
                )
            query_filter = qmodels.Filter(must=conditions)

        try:
            if not self.client:
                return []
            results = await self.client.search(
                collection_name=self.collection_name,
                query_vector=query_vector,
                limit=limit,
                query_filter=query_filter,
                with_payload=True,
            )
        except Exception:
            return []

        return [
            {
                "id": str(r.id),
                "score": r.score,
                "payload": r.payload or {},
            }
            for r in results
        ]


vector_store = VectorStoreService()
