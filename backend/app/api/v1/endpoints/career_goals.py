
from fastapi import (
    APIRouter,
    Depends,
    Query,
    Path,
    status
)

from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User

from app.schemas.common import MessageResponse

from app.schemas.career_goal import (
    CareerGoalCreate,
    CareerGoalUpdate,
    CareerGoalStatusUpdate,
    CareerGoalResponse,
    CareerGoalStatus,
    CareerGoalPriority,
    EmploymentType
)

from app.services import career_service as service


router = APIRouter(
    prefix="/career-goals",
    tags=["Career Goals"]
)


# ==========================================
# CREATE CAREER GOAL
# ==========================================

@router.post(
    "",
    response_model=CareerGoalResponse,
    status_code=status.HTTP_201_CREATED
)
def create_career_goal(
    data: CareerGoalCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.create_career_goal(
        db=db,
        user_id=current_user.user_id,
        data=data
    )


# ==========================================
# GET ALL CAREER GOALS
# ==========================================

@router.get(
    "",
    response_model=list[CareerGoalResponse]
)
def get_career_goals(
    status: CareerGoalStatus | None = Query(None),
    employment_type: EmploymentType | None = Query(None),
    priority: CareerGoalPriority | None = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_career_goals(
        db=db,
        user_id=current_user.user_id,
        status=status,
        employment_type=employment_type,
        priority=priority
    )


# ==========================================
# GET SINGLE CAREER GOAL
# ==========================================

@router.get(
    "/{career_goal_id}",
    response_model=CareerGoalResponse
)
def get_career_goal(
    career_goal_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_career_goal(
        db=db,
        user_id=current_user.user_id,
        career_goal_id=career_goal_id
    )


# ==========================================
# UPDATE CAREER GOAL
# ==========================================

@router.patch(
    "/{career_goal_id}",
    response_model=CareerGoalResponse
)
def update_career_goal(
    data: CareerGoalUpdate,
    career_goal_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.update_career_goal(
        db=db,
        user_id=current_user.user_id,
        career_goal_id=career_goal_id,
        data=data
    )


# ==========================================
# UPDATE CAREER GOAL STATUS
# ==========================================

@router.patch(
    "/{career_goal_id}/status",
    response_model=CareerGoalResponse
)
def update_career_goal_status(
    data: CareerGoalStatusUpdate,
    career_goal_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.update_career_goal_status(
        db=db,
        user_id=current_user.user_id,
        career_goal_id=career_goal_id,
        data=data
    )


# ==========================================
# DELETE CAREER GOAL
# ==========================================

@router.delete(
    "/{career_goal_id}",
    response_model=MessageResponse
)
def delete_career_goal(
    career_goal_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.delete_career_goal(
        db=db,
        user_id=current_user.user_id,
        career_goal_id=career_goal_id
    )
