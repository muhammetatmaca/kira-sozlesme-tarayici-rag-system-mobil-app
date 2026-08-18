# Source: teknikaltyapi.yaml → database.migrations, database.orm, database.tables

import asyncio
from logging.config import fileConfig
import os
from sqlalchemy import pool
from sqlalchemy.engine import Connection
from sqlalchemy.ext.asyncio import async_engine_from_config

from alembic import context

# this is the Alembic Config object, which provides
# access to the values within the .ini file in use.
config = context.config

# Interpret the config file for Python logging.
# This line sets up loggers basically.
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Overwrite sqlalchemy.url with environment variable if present
# Ref: teknikaltyapi.yaml → database
env_db_url = os.getenv("DATABASE_URL")
if env_db_url:
    # Ensure sync / async dialect is compatible
    if env_db_url.startswith("postgresql+asyncpg://"):
        config.set_main_option("sqlalchemy.url", env_db_url)
    elif env_db_url.startswith("postgresql://"):
        config.set_main_option("sqlalchemy.url", env_db_url.replace("postgresql://", "postgresql+asyncpg://", 1))

from app.core.database import Base
import app.models  # noqa: F401

target_metadata = Base.metadata

def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode.
    # Ref: teknikaltyapi.yaml → database.migrations ("zero-downtime migration strategy")
    """
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def do_run_migrations(connection: Connection) -> None:
    context.configure(connection=connection, target_metadata=target_metadata)

    with context.begin_transaction():
        context.run_migrations()


async def run_async_migrations() -> None:
    """In this scenario we need to create an Engine
    and associate a connection with the context.
    """
    connectable = async_engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    async with connectable.connect() as connection:
        await connection.run_sync(do_run_migrations)

    await connectable.dispose()


def run_migrations_online() -> None:
    """Run migrations in 'online' mode."""
    asyncio.run(run_async_migrations())


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
