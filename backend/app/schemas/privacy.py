# Source: teknikaltyapi.yaml → security.kvkk_compliance, database.tables.legal_references

import uuid
from datetime import date, datetime
from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, ConfigDict


class DPODetailsResponse(BaseModel):
    """Data Protection Officer contact information.
    Ref: security.kvkk_compliance.dpo_contact
    """
    dpo_email: str
    contact_address: str
    kvkk_representative: str
    data_controller: str
    retention_policy_days: int


class ConsentRecordRequest(BaseModel):
    """Consent recording model for KVKK compliance.
    Ref: security.kvkk_compliance.consent_management ("Granular consent records with timestamp + IP")
    """
    consent_type: str
    granted: bool
    metadata: Optional[Dict[str, Any]] = None


class LegalReferenceResponse(BaseModel):
    """Legal reference citation model.
    Ref: database.tables.legal_references
    """
    id: uuid.UUID
    source_type: Literal["tbk", "yargitay", "hakem", "doktrin"]
    article_number: Optional[str] = None
    title: str
    content: str
    effective_date: Optional[date] = None
    repealed: bool
    embedding_id: Optional[str] = None
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
