from fastapi import APIRouter, Depends

from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User

from app.schemas.productivity import (
    ProductivityAnalyticsResponse,
    ProductivityOverviewResponse,
    ProductivityInsight
)

from app.services import productivity_analytics_service as service


router = APIRouter(
    prefix="/productivity",
    tags=["Productivity"]
)


# ==========================================
# UNIFIED PRODUCTIVITY OVERVIEW
# ==========================================

@router.get(
    "/overview",
    response_model=ProductivityOverviewResponse
)
def get_productivity_overview(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_productivity_overview(
        db,
        current_user.user_id
    )


# ==========================================
# PRODUCTIVITY ANALYTICS
# ==========================================

@router.get(
    "/analytics",
    response_model=ProductivityAnalyticsResponse
)
def get_productivity_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_productivity_analytics(
        db,
        current_user.user_id
    )


# ==========================================
# PRODUCTIVITY INSIGHTS
# ==========================================

@router.get(
    "/insights",
    response_model=list[ProductivityInsight]
)
def get_productivity_insights(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    analytics = service.get_productivity_analytics(
        db,
        current_user.user_id
    )

    return analytics.insights