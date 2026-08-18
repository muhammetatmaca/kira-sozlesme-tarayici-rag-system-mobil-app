# Source: teknikaltyapi.yaml → database.tables

from app.core.database import Base
from app.models.user import User
from app.models.contract import Contract
from app.models.analysis import Analysis
from app.models.legal_reference import LegalReference
from app.models.audit_log import AuditLog

__all__ = [
    "Base",
    "User",
    "Contract",
    "Analysis",
    "LegalReference",
    "AuditLog",
]
