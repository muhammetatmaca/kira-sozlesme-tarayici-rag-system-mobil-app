# Source: teknikaltyapi.yaml → database.tables.contracts, security.encryption.at_rest

import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional
from decimal import Decimal
from sqlalchemy import BigInteger, DateTime, Enum, ForeignKey, Index, Numeric, String, text
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base
from app.models.types import EncryptedText


class Contract(Base):
    """SQLAlchemy model for contracts table.
    Ref: database.tables.contracts
    """
    __tablename__ = "contracts"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    s3_key: Mapped[str] = mapped_column(
        String(500),
        nullable=False,
    )
    original_filename: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True,
    )
    mime_type: Mapped[Optional[str]] = mapped_column(
        String(50),
        nullable=True,
    )
    file_size_bytes: Mapped[Optional[int]] = mapped_column(
        BigInteger,
        nullable=True,
    )
    ocr_status: Mapped[str] = mapped_column(
        Enum("pending", "processing", "completed", "failed", name="ocr_status_enum"),
        default="pending",
        server_default=text("'pending'"),
        nullable=False,
    )
    ocr_confidence: Mapped[Optional[Decimal]] = mapped_column(
        Numeric(3, 2),
        nullable=True,
    )
    extracted_text: Mapped[Optional[str]] = mapped_column(
        EncryptedText,
        nullable=True,
    )
    clauses_jsonb: Mapped[Optional[List[Dict[str, Any]]]] = mapped_column(
        JSONB,
        nullable=True,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=datetime.utcnow,
        server_default=text("now()"),
        nullable=False,
    )

    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="contracts")  # type: ignore # noqa: F821
    analyses: Mapped[list["Analysis"]] = relationship("Analysis", back_populates="contract", cascade="all, delete-orphan")  # type: ignore # noqa: F821

    __table_args__ = (
        Index("idx_contracts_user_id", "user_id"),
        Index("idx_contracts_ocr_status", "ocr_status"),
        Index("idx_contracts_clauses", "clauses_jsonb", postgresql_using="gin"),
    )
