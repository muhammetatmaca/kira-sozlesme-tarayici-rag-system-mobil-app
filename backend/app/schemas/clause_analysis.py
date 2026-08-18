# Source: teknikaltyapi.yaml → rag_pipeline.generation.structured_output_schema

from typing import List, Literal, Optional
from pydantic import BaseModel, Field


class ClauseAnalysis(BaseModel):
    """Structured clause assessment model.
    Ref: rag_pipeline.generation.structured_output_schema (VERBATIM COMPLIANCE)
    """
    clause_id: str
    risk_level: Literal["safe", "warning", "critical"]
    risk_score: int = Field(ge=0, le=100)
    plain_language_explanation: str
    legal_references: List[str]  # IDs from legal_references table
    suggested_revision: Optional[str] = None
    confidence: float = Field(ge=0, le=1)
    citations_verified: bool


class ContractAnalysisResult(BaseModel):
    """Top-level aggregated analysis result."""
    overall_risk_score: int = Field(ge=0, le=100)
    overall_risk_level: Literal["safe", "warning", "critical"]
    clauses: List[ClauseAnalysis]
    guardrail_passed: bool = True
    llm_model_used: str
    tokens_used: int
    latency_ms: int
