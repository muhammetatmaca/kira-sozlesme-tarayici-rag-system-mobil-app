# Source: teknikaltyapi.yaml → database.orm, database.tables, architecture.core_services.user_service.db

from typing import AsyncGenerator
from sqlalchemy import text
from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.orm import DeclarativeBase
from app.core.config import settings


class Base(DeclarativeBase):
    """SQLAlchemy 2.0 Declarative Base.
    Ref: database.orm ("SQLAlchemy 2.0 Declarative Style")
    """
    pass


# Async engine with connection pooling
# Ref: performance.rag_optimization.connection_pooling ("PgBouncer + Redis Cluster")
engine = create_async_engine(
    settings.DATABASE_URL,
    echo=settings.DEBUG,
    future=True,
    pool_pre_ping=True,
    pool_size=20,
    max_overflow=10,
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """Dependency that provides an async SQLAlchemy session.
    Ref: architecture.core_services.user_service.db
    """
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()


async def set_rls_user_context(session: AsyncSession, user_id: str) -> None:
    """Enforces PostgreSQL Row Level Security by setting session local user ID.
    Ref: database.tables.contracts.rls_policy ("USING (user_id = current_user_id())")
    Ref: security.authorization.rls ("PostgreSQL Row Level Security enforced on ALL queries")
    """
    await session.execute(
        text("SET LOCAL app.current_user_id = :user_id"),
        {"user_id": user_id}
    )
