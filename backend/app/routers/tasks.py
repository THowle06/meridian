from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, col, select

from app.database import get_session
from app.models.task import Task, utc_now
from app.schemas.task import TaskCreate, TaskRead, TaskUpdate

# Reusable type alias for injecting the DB session into route handlers
SessionDep = Annotated[Session, Depends(get_session)]

router = APIRouter(prefix="/api/v1/tasks", tags=["tasks"])


@router.get("", response_model=list[TaskRead])
def list_tasks(
    session: SessionDep,
    completed: bool | None = None,
) -> list[Task]:
    """List all tasks ordered newest-first, with an optional ?completed=true|false filter."""
    statement = select(Task)

    if completed is not None:
        statement = statement.where(Task.is_completed == completed)

    statement = statement.order_by(col(Task.created_at).desc())
    return list(session.exec(statement).all())


@router.post("", response_model=TaskRead, status_code=status.HTTP_201_CREATED)
def create_task(payload: TaskCreate, session: SessionDep) -> Task:
    """Create a new task and persist it to Neon."""
    task = Task.model_validate(payload)
    session.add(task)
    session.commit()
    session.refresh(task)
    return task


@router.get("/{task_id}", response_model=TaskRead)
def get_task(task_id: UUID, session: SessionDep) -> Task:
    """Fetch a single task by its UUID."""
    task = session.get(Task, task_id)
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found",
        )
    return task


@router.patch("/{task_id}", response_model=TaskRead)
def update_task(task_id: UUID, payload: TaskUpdate, session: SessionDep) -> Task:
    """Partially update a task (e.g., rename it or toggle is_completed)."""
    task = session.get(Task, task_id)
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found",
        )

    # exclude_unset=True ensures we only overwrite fields explicitly sent in the JSON body
    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        setattr(task, field, value)

    task.updated_at = utc_now()
    session.add(task)
    session.commit()
    session.refresh(task)
    return task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task_id: UUID, session: SessionDep) -> None:
    """Permanently delete a task by its UUID."""
    task = session.get(Task, task_id)
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found",
        )

    session.delete(task)
    session.commit()
