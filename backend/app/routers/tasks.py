from uuid import UUID

from fastapi import APIRouter, HTTPException, status
from sqlmodel import Session, col, select

from app.core.deps import CurrentUser, SessionDep
from app.models.task import Task, utc_now
from app.schemas.task import TaskCreate, TaskRead, TaskUpdate

router = APIRouter(prefix="/api/v1/tasks", tags=["tasks"])


def _get_user_task(task_id: UUID, user_id: UUID, session: Session) -> Task:
    """Fetch a task only if it exists and belongs to the given user; otherwise raise 404."""
    statement = select(Task).where(Task.id == task_id, Task.user_id == user_id)
    task = session.exec(statement).first()
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found",
        )
    return task


@router.get("", response_model=list[TaskRead])
def list_tasks(
    session: SessionDep,
    current_user: CurrentUser,
    completed: bool | None = None,
) -> list[Task]:
    """List tasks owned by the authenticated user, ordered newest-first."""
    statement = select(Task).where(Task.user_id == current_user.id)

    if completed is not None:
        statement = statement.where(Task.is_completed == completed)

    statement = statement.order_by(col(Task.created_at).desc())
    return list(session.exec(statement).all())


@router.post("", response_model=TaskRead, status_code=status.HTTP_201_CREATED)
def create_task(
    payload: TaskCreate,
    session: SessionDep,
    current_user: CurrentUser,
) -> Task:
    """Create a new task owned by the authenticated user."""
    task = Task.model_validate(payload, update={"user_id": current_user.id})
    session.add(task)
    session.commit()
    session.refresh(task)
    return task


@router.get("/{task_id}", response_model=TaskRead)
def get_task(
    task_id: UUID,
    session: SessionDep,
    current_user: CurrentUser,
) -> Task:
    """Fetch a single task by UUID if owned by the authenticated user."""
    _get_user_task(task_id, current_user.id, session)


@router.patch("/{task_id}", response_model=TaskRead)
def update_task(
    task_id: UUID,
    payload: TaskUpdate,
    session: SessionDep,
    current_user: CurrentUser,
) -> Task:
    """Partially update a task owned by the authenticated user."""
    task = _get_user_task(task_id, current_user.id, session)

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
def delete_task(
    task_id: UUID,
    session: SessionDep,
    current_user: CurrentUser,
) -> None:
    """Permanently delete a task owned by the authenticated user."""
    task = _get_user_task(task_id, current_user.id, session)
    session.delete(task)
    session.commit()
