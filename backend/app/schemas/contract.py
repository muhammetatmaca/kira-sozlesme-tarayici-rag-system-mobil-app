# Source: teknikaltyapi.yaml → architecture.data_flow_analysis.step_1_upload, database.tables.contracts

import uuid
from datetime import datetime
from decimal import Decimal
from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, ConfigDict, Field


class ContractClauseItem(BaseModel):
    """Segmented clause metadata and content.
    Ref: rag_pipeline.ingestion.metadata_extraction
    """
    clause_number: Optional[str] = None
    clause_title: Optional[str] = None
    contract_section: Optional[str] = None
    parties_mentioned: Optional[List[str]] = None
    text: str


class ContractUploadResponse(BaseModel):
    """Response format for contract upload endpoint.
    Ref: architecture.data_flow_analysis.step_1_upload.response ("{ contract_id, status: 'processing' }")
    """
    contract_id: uuid.UUID
    status: Literal["processing", "pending", "completed", "failed"] = "processing"


class ContractStatusResponse(BaseModel):
    """Status tracking model for contract OCR and analysis."""
    contract_id: uuid.UUID
    ocr_status: Literal["pending", "processing", "completed", "failed"]
    ocr_confidence: Optional[Decimal] = None
    analysis_id: Optional[uuid.UUID] = None
    status: str
    original_filename: Optional[str] = None
    file_size_bytes: Optional[int] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
