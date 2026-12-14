from fastapi import (
    APIRouter,
    Depends,
    Query
)

from sqlalchemy.orm import Session

from app.database.session import get_db

from app.dependencies.auth import get_current_user

from app.models.user import User

from app.schemas.academic import (
    AcademicOverviewResponse,
    AcademicAnalyticsResponse,
    AcademicPerformanceResponse,
    AcademicInsight
)

from app.services import (
    academic_analytics_service as service
)


router = APIRouter(
    prefix="/academics",
    tags=["Academic Analytics"]
)


@router.get(
    "/overview",
    response_model=AcademicOverviewResponse
)
def get_academic_overview(
    semester_id: int = Query(gt=0),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.get_academic_overview(
        db,
        user.user_id,
        semester_id
    )


@router.get(
    "/analytics",
    response_model=AcademicAnalyticsResponse
)
def get_academic_analytics(
    semester_id: int = Query(gt=0),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.get_academic_analytics(
        db,
        user.user_id,
        semester_id
    )


@router.get(
    "/performance",
    response_model=AcademicPerformanceResponse
)
def get_academic_performance(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.get_academic_performance(
        db,
        user.user_id
    )


@router.get(
    "/insights",
    response_model=list[AcademicInsight]
)
def get_academic_insights(
    semester_id: int = Query(gt=0),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.get_academic_insights(
        db,
        user.user_id,
        semester_id
    )   