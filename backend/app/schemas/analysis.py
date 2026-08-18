# Source: teknikaltyapi.yaml → database.tables.analyses, architecture.data_flow_analysis.step_3_rag_analysis

import uuid
from datetime import datetime
from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.schemas.clause_analysis import ClauseAnalysis


class AnalysisResponse(BaseModel):
    """Full analysis response representation.
    Ref: database.tables.analyses
    """
    id: uuid.UUID
    contract_id: uuid.UUID
    risk_score: Optional[int] = Field(None, ge=0, le=100)
    risk_level: Optional[Literal["safe", "warning", "critical"]] = None
    clauses_analysis: List[ClauseAnalysis]
    llm_model_used: Optional[str] = None
    tokens_used: Optional[int] = None
    latency_ms: Optional[int] = None
    guardrail_passed: bool = True
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AnalysisFilterParams(BaseModel):
    """Query filters for analysis results."""
    risk_level: Optional[Literal["safe", "warning", "critical"]] = None
    min_risk_score: Optional[int] = Field(None, ge=0, le=100)
    max_risk_score: Optional[int] = Field(None, ge=0, le=100)
