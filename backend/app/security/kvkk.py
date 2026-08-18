# Source: teknikaltyapi.yaml → security.kvkk_compliance, database.tables.audit_logs

import uuid
from datetime import datetime, timezone
from typing import Any, Dict, Optional
from sqlalchemy import delete, insert, update
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.audit_log import AuditLog
from app.models.contract import Contract
from app.models.user import User


class KVKKComplianceManager:
    """KVKK (TR) and GDPR (EU) compliance workflows.
    Ref: security.kvkk_compliance
    """

    @staticmethod
    async def log_audit_event(
        session: AsyncSession,
        action: str,  # upload, analyze, download, delete
        user_id: Optional[uuid.UUID] = None,
        resource_type: Optional[str] = None,
        resource_id: Optional[uuid.UUID] = None,
        ip_address: Optional[str] = None,
        user_agent: Optional[str] = None,
        metadata: Optional[Dict[str, Any]] = None,
    ) -> None:
        """Records an immutable audit event in the partitioned audit_logs table.
        Ref: database.tables.audit_logs
        Ref: security.kvkk_compliance.consent_management
        """
        audit_entry = AuditLog(
            user_id=user_id,
            action=action,
            resource_type=resource_type,
            resource_id=resource_id,
            ip_address=ip_address,
            user_agent=user_agent,
            metadata_jsonb=metadata or {},
            timestamp=datetime.now(timezone.utc),
        )
        session.add(audit_entry)
        await session.flush()

    @staticmethod
    async def trigger_cascade_deletion(
        session: AsyncSession,
        user_id: uuid.UUID,
    ) -> None:
        """Executes automated cascade deletion of all user data.
        Ref: security.kvkk_compliance.right_to_deletion ("Automated cascade delete within 30 days of request")
        """
        # Soft-delete user record and mark deleted_at
        now = datetime.now(timezone.utc)
        await session.execute(
            update(User).where(User.id == user_id).values(deleted_at=now)
        )
        # Delete contracts (analyses will cascade delete via FK constraint)
        await session.execute(
            delete(Contract).where(Contract.user_id == user_id)
        )
        await session.commit()


kvkk_manager = KVKKComplianceManager()
