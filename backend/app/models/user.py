# Source: teknikaltyapi.yaml → database.tables.users, security.encryption.field_level_encryption

import uuid
from datetime import datetime
from typing import Optional
from sqlalchemy import DateTime, Enum, Index, String, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base
from app.models.types import EncryptedString


class User(Base):
    """SQLAlchemy model for users table.
    Ref: database.tables.users
    """
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        server_default=text("gen_random_uuid()"),
    )
    email: Mapped[str] = mapped_column(
        String(255),
        unique=True,
        nullable=False,
    )
    phone: Mapped[Optional[str]] = mapped_column(
        EncryptedString(255),
        nullable=True,
    )
    subscription_tier: Mapped[str] = mapped_column(
        Enum("free", "pro", "enterprise", name="subscription_tier_enum"),
        default="free",
        server_default=text("'free'"),
        nullable=False,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=datetime.utcnow,
        server_default=text("now()"),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=datetime.utcnow,
        server_default=text("now()"),
        onupdate=datetime.utcnow,
        nullable=False,
    )
    deleted_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    # Relationships
    contracts: Mapped[list["Contract"]] = relationship("Contract", back_populates="user", cascade="all, delete-orphan")  # type: ignore # noqa: F821

    __table_args__ = (
        Index("idx_users_email", "email"),
        Index("idx_users_subscription", "subscription_tier"),
    )
