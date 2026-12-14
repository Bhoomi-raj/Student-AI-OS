
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User

from app.schemas.dashboard import (
    StudentDashboardResponse
)

from app.services import dashboard_service


router = APIRouter(
    prefix="/dashboard",
    tags=["Student Dashboard"]
)


@router.get(
    "",
    response_model=StudentDashboardResponse
)
def get_dashboard(
    upcoming_days: int = Query(
        default=30,
        ge=1,
        le=365
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return dashboard_service.get_student_dashboard(
        db=db,
        user_id=current_user.user_id,
        upcoming_days=upcoming_days
    )
