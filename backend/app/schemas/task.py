from datetime import datetime
from uuid import UUID

from sqlmodel import Field, SQLModel


class TaskCreate(SQLModel):
    """Payload for creating a new task (POST /api/v1/tasks)."""

    title: str = Field(min_length=1, max_length=255)
    description: str | None = None
    due_date: datetime | None = None


class TaskUpdate(SQLModel):
    """Payload for partially updating a task (PATCH /api/v1/tasks/{id})."""

    # All fields are optional so clients can send only what changed (e.g., just is_completed)
    title: str | None = Field(default=None, min_length=1, max_length=255)
    description: str | None = None
    is_completed: bool | None = None
    due_date: datetime | None = None


class TaskRead(SQLModel):
    """Response model returned by the API for a task."""

    id: UUID
    title: str
    description: str | None
    is_completed: bool
    due_date: datetime | None
    created_at: datetime
    updated_at: datetime
