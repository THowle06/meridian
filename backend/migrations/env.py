import os
from logging.config import fileConfig

from alembic import context

# Import all models here so SQLModel.metadata registers their tables for autogenerate
from app.models import Task, User  # noqa: F401
from dotenv import load_dotenv
from sqlalchemy import engine_from_config, pool
from sqlmodel import SQLModel

# Load backend/.env so Alembic can read DATABASE_URL
load_dotenv()

config = context.config

# Use the DIRECT (unpooled) Neon connection string for schema migrations
raw_url = os.getenv("DATABASE_URL") or os.getenv("DATABASE_URL_POOLED")
if not raw_url:
    raise RuntimeError("DATABASE_URL not found in backend/.env")

# Ensure SQLAlchemy uses the psycopg v3 driver
if raw_url.startswith("postgresql://"):
    raw_url = raw_url.replace("postgresql://", "postgresql+psycopg://", 1)

config.set_main_option("sqlalchemy.url", raw_url)

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Point Alembic at SQLModel's combined table metadata
target_metadata = SQLModel.metadata


def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode (generates SQL without connecting.)"""
    url = config.get_main_option("sqlalchemy.url")
    context.config(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Run migrations in 'online' mode (connects directly to Neon)."""
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata)

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
