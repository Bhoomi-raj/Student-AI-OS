
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User

from app.services import career_analytics_service as service

from app.schemas.career_analytics import (
    CareerDashboardResponse,
    CareerGoalStatistics,
    StudentSkillStatistics,
    RoadmapStatistics,
    ProjectStatistics,
    ResourceStatistics,
    CareerDeadlinesResponse,
    SkillGapResponse,
    CareerReadinessResponse
)


router = APIRouter(
    prefix="/career",
    tags=["Career Analytics"]
)


# ==========================================
# CAREER DASHBOARD
# ==========================================

@router.get(
    "/dashboard",
    response_model=CareerDashboardResponse
)
def get_career_dashboard(
    upcoming_days: int = Query(
        default=30,
        ge=1,
        le=365
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_career_dashboard(
        db=db,
        user_id=current_user.user_id,
        upcoming_days=upcoming_days
    )


# ==========================================
# CAREER GOAL ANALYTICS
# ==========================================

@router.get(
    "/analytics/goals",
    response_model=CareerGoalStatistics
)
def get_career_goal_statistics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_career_goal_statistics(
        db=db,
        user_id=current_user.user_id
    )


# ==========================================
# STUDENT SKILL ANALYTICS
# ==========================================

@router.get(
    "/analytics/skills",
    response_model=StudentSkillStatistics
)
def get_student_skill_statistics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_student_skill_statistics(
        db=db,
        user_id=current_user.user_id
    )


# ==========================================
# ROADMAP ANALYTICS
# ==========================================

@router.get(
    "/analytics/roadmaps",
    response_model=RoadmapStatistics
)
def get_roadmap_statistics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_roadmap_statistics(
        db=db,
        user_id=current_user.user_id
    )


# ==========================================
# PROJECT ANALYTICS
# ==========================================

@router.get(
    "/analytics/projects",
    response_model=ProjectStatistics
)
def get_project_statistics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_project_statistics(
        db=db,
        user_id=current_user.user_id
    )


# ==========================================
# RESOURCE ANALYTICS
# ==========================================

@router.get(
    "/analytics/resources",
    response_model=ResourceStatistics
)
def get_resource_statistics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_resource_statistics(
        db=db,
        user_id=current_user.user_id
    )


# ==========================================
# CAREER DEADLINES
# ==========================================

@router.get(
    "/deadlines",
    response_model=CareerDeadlinesResponse
)
def get_career_deadlines(
    upcoming_days: int = Query(
        default=30,
        ge=1,
        le=365
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_career_deadlines(
        db=db,
        user_id=current_user.user_id,
        upcoming_days=upcoming_days
    )


# ==========================================
# SKILL GAP ANALYSIS
# ==========================================

@router.get(
    "/skill-gap",
    response_model=SkillGapResponse
)
def get_skill_gap_analysis(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_skill_gap_analysis(
        db=db,
        user_id=current_user.user_id
    )


# ==========================================
# CAREER READINESS
# ==========================================

@router.get(
    "/readiness",
    response_model=CareerReadinessResponse
)
def get_career_readiness(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_career_readiness(
        db=db,
        user_id=current_user.user_id
    )
