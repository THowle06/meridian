from datetime import UTC, datetime
from uuid import UUID, uuid4

from sqlalchemy import Column, DateTime, Text
from sqlmodel import Field, SQLModel


def utc_now() -> datetime:
    """Return the current UTC timestamp (timezone-aware)."""
    return datetime.now(UTC)


class Task(SQLModel, table=True):
    """Database table model for Meridian tasks."""

    __tablename__ = "tasks"

    # UUID primary key generated automatically on insert
    id: UUID = Field(default_factory=uuid4, primary_key=True)

    # Owner of this task; indexed for fast per-user task queries
    user_id: UUID = Field(foreign_key="users.id", index=True, nullable=False)

    # Required short title (indexed for faster lookups/filtering later)
    title: str = Field(max_length=255, nullable=False)

    # Optional longer description stored as Postgres TEXT
    description: str | None = Field(default=None, sa_column=Column(Text, nullable=True))

    # Completion flag, defaults to False for new tasks
    is_completed: bool = Field(default=False, nullable=False)

    # Optional due date stored with timezone awareness (TIMESTAMPTZ)
    due_date: datetime | None = Field(
        default=None,
        sa_column=Column(DateTime(timezone=True), nullable=True),
    )

    # Audit timestamps
    created_at: datetime = Field(
        default_factory=utc_now,
        sa_column=Column(DateTime(timezone=True), nullable=False),
    )
    updated_at: datetime = Field(
        default_factory=utc_now,
        sa_column=Column(DateTime(timezone=True), nullable=False),
    )
