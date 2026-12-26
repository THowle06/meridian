from datetime import UTC, datetime
from uuid import UUID, uuid4

from sqlalchemy import Column, DateTime
from sqlmodel import Field, SQLModel


def utc_now() -> datetime:
    """Return the current UTC timestamp (timezone-aware)."""
    return datetime.now(UTC)


class User(SQLModel, table=True):
    """Database table model for Meridian users."""

    __tablename__ = "users"

    # UUID primary key generated automatically on insert
    id: UUID = Field(default_factory=uuid4, primary_key=True)

    # Unique email address indexed for fast login lookups
    email: str = Field(max_length=255, unique=True, index=True, nullable=False)

    # Argon2 hashed password
    hashed_password: str = Field(nullable=False)

    # Audit timestamps
    created_at: datetime = Field(
        default_factory=utc_now,
        sa_column=Column(DateTime(timezone=True), nullable=False),
    )
    updated_at: datetime = Field(
        default_factory=utc_now,
        sa_column=Column(DateTime(timezone=True), nullable=False),
    )
