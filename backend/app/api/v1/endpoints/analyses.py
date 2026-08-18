# Source: teknikaltyapi.yaml → database.tables.analyses, architecture.data_flow_analysis.step_3_rag_analysis, performance.api_latency

import uuid
from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db, set_rls_user_context
from app.models.analysis import Analysis
from app.models.contract import Contract
from app.schemas.analysis import AnalysisResponse
from app.schemas.clause_analysis import ClauseAnalysis
from app.security.auth import AuthenticatedUser, get_current_user
from app.security.kvkk import kvkk_manager
from app.services.pdf_service import pdf_generator

router = APIRouter(prefix="/analyses", tags=["Analyses"])


@router.get(
    "/{analysis_id}",
    response_model=AnalysisResponse,
    summary="Get analysis results for a contract",
)
async def get_analysis(
    analysis_id: uuid.UUID,
    response: Response,
    current_user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> AnalysisResponse:
    """Retrieves full clause-by-clause legal analysis with risk score and grounding citations.
    Ref: performance.api_latency.get_results ("p95 < 300ms (cached)")
    """
    await set_rls_user_context(db, str(current_user.id))

    res = await db.execute(
        select(Analysis, Contract)
        .join(Contract, Analysis.contract_id == Contract.id)
        .where(Analysis.id == analysis_id, Contract.user_id == current_user.id)
    )
    row = res.first()
    if not row:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Analysis not found or access denied.",
        )

    analysis, contract = row

    # Set cache headers for fast cached retrieval
    response.headers["Cache-Control"] = "private, max-age=3600"

    # Convert clauses dicts into ClauseAnalysis objects
    clauses = [ClauseAnalysis.model_validate(c) for c in (analysis.clauses_analysis or [])]

    # Log KVKK audit event
    await kvkk_manager.log_audit_event(
        session=db,
        action="analyze",
        user_id=current_user.id,
        resource_type="analysis",
        resource_id=analysis_id,
    )
    await db.commit()

    return AnalysisResponse(
        id=analysis.id,
        contract_id=analysis.contract_id,
        risk_score=analysis.risk_score,
        risk_level=analysis.risk_level,  # type: ignore
        clauses_analysis=clauses,
        llm_model_used=analysis.llm_model_used,
        tokens_used=analysis.tokens_used,
        latency_ms=analysis.latency_ms,
        guardrail_passed=analysis.guardrail_passed,
        created_at=analysis.created_at,
    )


@router.get(
    "/{analysis_id}/pdf",
    summary="Download PDF report of analysis",
)
async def download_analysis_pdf(
    analysis_id: uuid.UUID,
    current_user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Response:
    """Downloads structured PDF report."""
    await set_rls_user_context(db, str(current_user.id))

    res = await db.execute(
        select(Analysis, Contract)
        .join(Contract, Analysis.contract_id == Contract.id)
        .where(Analysis.id == analysis_id, Contract.user_id == current_user.id)
    )
    row = res.first()
    if not row:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Analysis not found.",
        )

    analysis, _ = row
    pdf_bytes = pdf_generator.generate_pdf_report(
        risk_score=analysis.risk_score or 0,
        risk_level=analysis.risk_level or "safe",
        clauses=analysis.clauses_analysis or [],
    )

    # Log download event
    await kvkk_manager.log_audit_event(
        session=db,
        action="download",
        user_id=current_user.id,
        resource_type="analysis_pdf",
        resource_id=analysis_id,
    )
    await db.commit()

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=kiraai_analysis_{analysis_id}.pdf"},
    )
