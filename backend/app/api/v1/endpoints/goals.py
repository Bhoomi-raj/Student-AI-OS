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

from app.schemas.goal import (
    GoalCreate,
    GoalUpdate,
    GoalResponse,
    GoalProgressUpdate,
    GoalCategory,
    GoalType,
    GoalStatus
)

from app.services import productivity_service as service


router = APIRouter(
    prefix="/goals",
    tags=["Goals"]
)


# ==========================================
# GET ALL GOALS
# ==========================================

@router.get(
    "",
    response_model=list[GoalResponse]
)
def list_goals(
    status: GoalStatus | None = None,
    category: GoalCategory | None = None,
    goal_type: GoalType | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.list_goals(
        db,
        current_user.user_id,
        status=status,
        category=category,
        goal_type=goal_type
    )


# ==========================================
# GET SINGLE GOAL
# ==========================================

@router.get(
    "/{goal_id}",
    response_model=GoalResponse
)
def get_goal(
    goal_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_goal(
        db,
        current_user.user_id,
        goal_id
    )


# ==========================================
# CREATE GOAL
# ==========================================

@router.post(
    "",
    response_model=GoalResponse,
    status_code=status.HTTP_201_CREATED
)
def create_goal(
    data: GoalCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.create_goal(
        db,
        current_user.user_id,
        data
    )


# ==========================================
# UPDATE GOAL
# ==========================================

@router.patch(
    "/{goal_id}",
    response_model=GoalResponse
)
def update_goal(
    goal_id: int,
    data: GoalUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.update_goal(
        db,
        current_user.user_id,
        goal_id,
        data
    )


# ==========================================
# UPDATE GOAL PROGRESS
# ==========================================

@router.patch(
    "/{goal_id}/progress",
    response_model=GoalResponse
)
def update_goal_progress(
    goal_id: int,
    data: GoalProgressUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.update_goal_progress(
        db,
        current_user.user_id,
        goal_id,
        data.progress_percentage
    )


# ==========================================
# DELETE GOAL
# ==========================================

@router.delete(
    "/{goal_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_goal(
    goal_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    service.delete_goal(
        db,
        current_user.user_id,
        goal_id
    )

    return Response(
        status_code=status.HTTP_204_NO_CONTENT
    )