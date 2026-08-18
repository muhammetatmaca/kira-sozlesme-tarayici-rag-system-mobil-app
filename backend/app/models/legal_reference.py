# Source: teknikaltyapi.yaml → database.tables.legal_references

import uuid
from datetime import date, datetime
from typing import Optional
from sqlalchemy import Boolean, Date, DateTime, Enum, Index, String, Text, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base


class LegalReference(Base):
    """SQLAlchemy model for legal_references table.
    TBK, Yargıtay kararları, Tüketici Hakem Kurulu kararları, Doktrin.
    Ref: database.tables.legal_references
    """
    __tablename__ = "legal_references"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    source_type: Mapped[str] = mapped_column(
        Enum("tbk", "yargitay", "hakem", "doktrin", name="legal_source_type_enum"),
        nullable=False,
    )
    article_number: Mapped[Optional[str]] = mapped_column(
        String(20),
        nullable=True,
    )
    title: Mapped[str] = mapped_column(
        String(500),
        nullable=False,
    )
    content: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    effective_date: Mapped[Optional[date]] = mapped_column(
        Date,
        nullable=True,
    )
    repealed: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        server_default=text("false"),
        nullable=False,
    )
    embedding_id: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=datetime.utcnow,
        server_default=text("now()"),
        onupdate=datetime.utcnow,
        nullable=False,
    )

    __table_args__ = (
        Index("idx_legal_source_article", "source_type", "article_number"),
        Index("idx_legal_effective_date", "effective_date"),
    )
