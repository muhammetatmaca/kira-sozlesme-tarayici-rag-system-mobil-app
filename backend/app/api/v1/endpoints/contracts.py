# Source: teknikaltyapi.yaml → architecture.data_flow_analysis.step_1_upload, database.tables.contracts, security.authorization.rls

import base64
import uuid
from typing import Literal
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db, set_rls_user_context
from app.models.contract import Contract
from app.models.user import User
from app.schemas.contract import ContractStatusResponse, ContractUploadResponse
from app.security.auth import AuthenticatedUser, get_current_user
from app.security.kvkk import kvkk_manager
from app.workers.ocr_tasks import ocr_process_task

router = APIRouter(prefix="/contracts", tags=["Contracts"])

ALLOWED_MIME_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/jpg"]
MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10MB (Ref: architecture.data_flow_analysis.step_1_upload.validation)


@router.post(
    "/upload",
    response_model=ContractUploadResponse,
    status_code=status.HTTP_202_ACCEPTED,
    summary="Upload contract file for OCR & RAG analysis",
)
async def upload_contract(
    file: UploadFile = File(...),
    current_user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> ContractUploadResponse:
    """Uploads contract document (PDF/JPG/PNG), validates size/type, stores encrypted, and queues async OCR.
    Ref: architecture.data_flow_analysis.step_1_upload
    """
    # 1. Validate MIME type (Ref: step_1_upload.validation)
    if file.content_type not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type '{file.content_type}'. Allowed types: pdf, jpg, png",
        )

    # Read content
    file_bytes = await file.read()
    file_size = len(file_bytes)

    # 2. Validate Max Size 10MB (Ref: step_1_upload.validation)
    if file_size > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="File size exceeds maximum allowed limit of 10MB.",
        )

    # 3. Ensure User exists or create user record
    user_res = await db.execute(select(User).where(User.id == current_user.id))
    user = user_res.scalar_one_or_none()
    if not user:
        user = User(
            id=current_user.id,
            email=current_user.email or f"{current_user.id}@kiraai.local",
            subscription_tier=current_user.subscription_tier,
        )
        db.add(user)
        await db.commit()

    # Enforce Row Level Security context
    await set_rls_user_context(db, str(current_user.id))

    contract_id = uuid.uuid4()
    s3_key = f"contracts/{current_user.id}/{contract_id}/{file.filename}"

    # 4. Insert Contract Record into PostgreSQL
    contract = Contract(
        id=contract_id,
        user_id=current_user.id,
        s3_key=s3_key,
        original_filename=file.filename or "contract.pdf",
        mime_type=file.content_type or "application/pdf",
        file_size_bytes=file_size,
        ocr_status="pending",
    )
    db.add(contract)

    # Log KVKK audit event
    await kvkk_manager.log_audit_event(
        session=db,
        action="upload",
        user_id=current_user.id,
        resource_type="contract",
        resource_id=contract_id,
        metadata={"filename": file.filename, "size_bytes": file_size},
    )

    await db.commit()

    # 5. Queue async OCR Celery task (Ref: architecture.data_flow_analysis.step_2_ocr_async)
    file_b64 = base64.b64encode(file_bytes).decode("utf-8")
    ocr_process_task.delay(str(contract_id), file_b64, file.filename or "contract.pdf")

    return ContractUploadResponse(
        contract_id=contract_id,
        status="processing",
    )


@router.get(
    "/{contract_id}/status",
    response_model=ContractStatusResponse,
    summary="Get processing status of uploaded contract",
)
async def get_contract_status(
    contract_id: uuid.UUID,
    current_user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> ContractStatusResponse:
    """Checks the status of OCR and RAG processing."""
    await set_rls_user_context(db, str(current_user.id))

    res = await db.execute(
        select(Contract).where(Contract.id == contract_id, Contract.user_id == current_user.id)
    )
    contract = res.scalar_one_or_none()
    if not contract:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Contract not found.",
        )

    # Check if analysis exists
    from app.models.analysis import Analysis
    analysis_res = await db.execute(
        select(Analysis).where(Analysis.contract_id == contract_id)
    )
    analysis = analysis_res.scalar_one_or_none()

    status_str = "completed" if analysis else contract.ocr_status

    return ContractStatusResponse(
        contract_id=contract.id,
        ocr_status=contract.ocr_status,  # type: ignore
        ocr_confidence=contract.ocr_confidence,
        analysis_id=analysis.id if analysis else None,
        status=status_str,
        original_filename=contract.original_filename,
        file_size_bytes=contract.file_size_bytes,
        created_at=contract.created_at,
    )
