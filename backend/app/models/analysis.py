# Source: teknikaltyapi.yaml → database.tables.analyses

import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional
from sqlalchemy import Boolean, CheckConstraint, DateTime, Enum, ForeignKey, Index, Integer, SmallInteger, String, text
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class Analysis(Base):
    """SQLAlchemy model for analyses table.
    Ref: database.tables.analyses
    """
    __tablename__ = "analyses"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    contract_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("contracts.id", ondelete="CASCADE"),
        nullable=False,
    )
    risk_score: Mapped[Optional[int]] = mapped_column(
        SmallInteger,
        nullable=True,
    )
    risk_level: Mapped[Optional[str]] = mapped_column(
        Enum("safe", "warning", "critical", name="risk_level_enum"),
        nullable=True,
    )
    clauses_analysis: Mapped[List[Dict[str, Any]]] = mapped_column(
        JSONB,
        nullable=False,
    )
    llm_model_used: Mapped[Optional[str]] = mapped_column(
        String(50),
        nullable=True,
    )
    tokens_used: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True,
    )
    latency_ms: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True,
    )
    guardrail_passed: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        server_default=text("true"),
        nullable=False,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=datetime.utcnow,
        server_default=text("now()"),
        nullable=False,
    )

    # Relationships
    contract: Mapped["Contract"] = relationship("Contract", back_populates="analyses")  # type: ignore # noqa: F821

    __table_args__ = (
        CheckConstraint("risk_score BETWEEN 0 AND 100", name="chk_analyses_risk_score_range"),
        Index("idx_analyses_contract_id", "contract_id"),
        Index("idx_analyses_risk_level", "risk_level"),
        Index("idx_analyses_clauses", "clauses_analysis", postgresql_using="gin"),
    )
