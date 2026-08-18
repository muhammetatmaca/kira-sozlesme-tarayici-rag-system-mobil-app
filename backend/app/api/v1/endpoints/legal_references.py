# Source: teknikaltyapi.yaml → database.tables.legal_references, performance.api_latency.search_legal_refs

from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.models.legal_reference import LegalReference
from app.schemas.privacy import LegalReferenceResponse

router = APIRouter(prefix="/legal-references", tags=["Legal References"])


@router.get(
    "/search",
    response_model=List[LegalReferenceResponse],
    summary="Search TBK and court precedents",
)
async def search_legal_references(
    q: str = Query(..., min_length=2, description="Search query term"),
    source_type: Optional[str] = Query(None, description="Filter by source type (tbk, yargitay, hakem, doktrin)"),
    db: AsyncSession = Depends(get_db),
) -> List[LegalReferenceResponse]:
    """Searches legal references database with optional source filtering.
    Ref: performance.api_latency.search_legal_refs ("p95 < 200ms")
    """
    stmt = select(LegalReference).where(
        or_(
            LegalReference.title.ilike(f"%{q}%"),
            LegalReference.content.ilike(f"%{q}%"),
            LegalReference.article_number.ilike(f"%{q}%"),
        )
    )
    if source_type:
        stmt = stmt.where(LegalReference.source_type == source_type)

    stmt = stmt.limit(20)
    res = await db.execute(stmt)
    references = res.scalars().all()

    return [LegalReferenceResponse.model_validate(r) for r in references]
