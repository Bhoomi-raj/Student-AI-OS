from fastapi import (
    APIRouter,
    Depends,
    Response,
    status
)

from sqlalchemy.orm import Session

from app.database.session import get_db

from app.dependencies.auth import get_current_user

from app.models.user import User

from app.schemas.task import (
    TaskCreate,
    TaskUpdate,
    TaskResponse,
    TaskStatusUpdate,
    TaskStatus,
    TaskCategory,
    TaskPriority
)

from app.services import productivity_service as service


router = APIRouter(
    prefix="/tasks",
    tags=["Tasks"]
)


# ==========================================
# GET ALL TASKS
# ==========================================

@router.get(
    "",
    response_model=list[TaskResponse]
)
def list_tasks(
    status: TaskStatus | None = None,
    category: TaskCategory | None = None,
    priority: TaskPriority | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.list_tasks(
        db,
        current_user.user_id,
        status=status,
        category=category,
        priority=priority
    )


# ==========================================
# GET SINGLE TASK
# ==========================================

@router.get(
    "/{task_id}",
    response_model=TaskResponse
)
def get_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_task(
        db,
        current_user.user_id,
        task_id
    )


# ==========================================
# CREATE TASK
# ==========================================

@router.post(
    "",
    response_model=TaskResponse,
    status_code=status.HTTP_201_CREATED
)
def create_task(
    data: TaskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.create_task(
        db,
        current_user.user_id,
        data
    )


# ==========================================
# UPDATE TASK
# ==========================================

@router.patch(
    "/{task_id}",
    response_model=TaskResponse
)
def update_task(
    task_id: int,
    data: TaskUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.update_task(
        db,
        current_user.user_id,
        task_id,
        data
    )


# ==========================================
# UPDATE TASK STATUS
# ==========================================

@router.patch(
    "/{task_id}/status",
    response_model=TaskResponse
)
def update_task_status(
    task_id: int,
    data: TaskStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.update_task_status(
        db,
        current_user.user_id,
        task_id,
        data.status
    )


# ==========================================
# DELETE TASK
# ==========================================

@router.delete(
    "/{task_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    service.delete_task(
        db,
        current_user.user_id,
        task_id
    )

    return Response(
        status_code=status.HTTP_204_NO_CONTENT
    )