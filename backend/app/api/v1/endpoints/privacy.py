# Source: teknikaltyapi.yaml → security.kvkk_compliance

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.config import settings
from app.core.database import get_db
from app.schemas.privacy import ConsentRecordRequest, DPODetailsResponse
from app.security.auth import AuthenticatedUser, get_current_user
from app.security.kvkk import kvkk_manager

router = APIRouter(prefix="/privacy", tags=["Privacy & KVKK"])


@router.get(
    "/dpo",
    response_model=DPODetailsResponse,
    summary="Get Data Protection Officer (DPO) contact info",
)
async def get_dpo_details() -> DPODetailsResponse:
    """Embedded in app + API endpoint /api/v1/privacy/dpo.
    Ref: security.kvkk_compliance.dpo_contact
    """
    return DPODetailsResponse(
        dpo_email=settings.DPO_CONTACT_EMAIL,
        contact_address="KiraAI Hukuk & KVKK Departmanı, Maslak, İstanbul, Türkiye",
        kvkk_representative="KiraAI Veri Koruma Temsilcisi",
        data_controller="KiraAI Yazılım ve Danışmanlık A.Ş.",
        retention_policy_days=settings.KVKK_DATA_RETENTION_DAYS,
    )


@router.post(
    "/consent",
    status_code=status.HTTP_201_CREATED,
    summary="Record granular consent with timestamp and IP",
)
async def record_consent(
    request: Request,
    body: ConsentRecordRequest,
    current_user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Records user consent.
    Ref: security.kvkk_compliance.consent_management ("Granular consent records with timestamp + IP")
    """
    client_ip = request.client.host if request.client else "127.0.0.1"
    user_agent = request.headers.get("User-Agent")

    await kvkk_manager.log_audit_event(
        session=db,
        action=f"consent_{body.consent_type}_{'granted' if body.granted else 'revoked'}",
        user_id=current_user.id,
        resource_type="consent",
        ip_address=client_ip,
        user_agent=user_agent,
        metadata=body.metadata or {},
    )
    await db.commit()

    return {"status": "success", "message": "Consent recorded successfully."}


@router.delete(
    "/delete-account",
    status_code=status.HTTP_200_OK,
    summary="Trigger right to deletion (KVKK cascade delete)",
)
async def delete_user_account(
    current_user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Executes cascade deletion of user and all associated contract data within 30 days.
    Ref: security.kvkk_compliance.right_to_deletion
    """
    await kvkk_manager.log_audit_event(
        session=db,
        action="delete_account_requested",
        user_id=current_user.id,
        resource_type="user",
        resource_id=current_user.id,
    )
    await kvkk_manager.trigger_cascade_deletion(session=db, user_id=current_user.id)

    return {
        "status": "success",
        "message": "Account and associated data deletion scheduled in compliance with KVKK.",
    }
