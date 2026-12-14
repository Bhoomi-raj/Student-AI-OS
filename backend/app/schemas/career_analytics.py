from datetime import date, datetime
from decimal import Decimal
from typing import Literal

from pydantic import Field

from app.schemas.common import BaseSchema

# ==========================================
# CAREER GOAL STATISTICS
# ==========================================

class CareerGoalStatistics(BaseSchema):

    total_goals: int = Field(ge=0)

    pending_goals: int = Field(ge=0)

    in_progress_goals: int = Field(ge=0)

    achieved_goals: int = Field(ge=0)

    cancelled_goals: int = Field(ge=0)

    overdue_goals: int = Field(ge=0)

    upcoming_goals: int = Field(ge=0)

    internship_goals: int = Field(ge=0)

    full_time_goals: int = Field(ge=0)

    achievement_percentage: float = Field(
        ge=0,
        le=100
    )
    # ==========================================
# SKILL CATEGORY STATISTICS
# ==========================================

class SkillCategoryStatistics(BaseSchema):

    category: str

    total_skills: int = Field(ge=0)

    completed_skills: int = Field(ge=0)

    average_progress: float = Field(
        ge=0,
        le=100
    )# ==========================================
# STUDENT SKILL STATISTICS
# ==========================================

class StudentSkillStatistics(BaseSchema):

    total_skills: int = Field(ge=0)

    not_started_skills: int = Field(ge=0)

    learning_skills: int = Field(ge=0)

    completed_skills: int = Field(ge=0)

    needs_revision_skills: int = Field(ge=0)

    beginner_skills: int = Field(ge=0)

    intermediate_skills: int = Field(ge=0)

    advanced_skills: int = Field(ge=0)

    expert_skills: int = Field(ge=0)

    target_skills: int = Field(ge=0)

    completed_target_skills: int = Field(ge=0)

    average_progress: float = Field(
        ge=0,
        le=100
    )

    target_skill_completion_percentage: float = Field(
        ge=0,
        le=100
    )

    average_confidence: float | None = Field(
        default=None,
        ge=1,
        le=5
    )

    category_breakdown: list[SkillCategoryStatistics]
    # ==========================================
# ROADMAP STATISTICS
# ==========================================

class RoadmapStatistics(BaseSchema):

    total_roadmaps: int = Field(ge=0)

    pending_roadmaps: int = Field(ge=0)

    in_progress_roadmaps: int = Field(ge=0)

    completed_roadmaps: int = Field(ge=0)

    cancelled_roadmaps: int = Field(ge=0)

    total_steps: int = Field(ge=0)

    pending_steps: int = Field(ge=0)

    in_progress_steps: int = Field(ge=0)

    completed_steps: int = Field(ge=0)

    skipped_steps: int = Field(ge=0)

    overdue_steps: int = Field(ge=0)

    completion_percentage: float = Field(
        ge=0,
        le=100
    )

    resolved_percentage: float = Field(
        ge=0,
        le=100
    )

    total_estimated_hours: Decimal = Field(ge=0)

    completed_estimated_hours: Decimal = Field(ge=0)
    # ==========================================
# PROJECT STATISTICS
# ==========================================

class ProjectStatistics(BaseSchema):

    total_projects: int = Field(ge=0)

    planned_projects: int = Field(ge=0)

    in_progress_projects: int = Field(ge=0)

    completed_projects: int = Field(ge=0)

    on_hold_projects: int = Field(ge=0)

    cancelled_projects: int = Field(ge=0)

    overdue_projects: int = Field(ge=0)

    portfolio_projects: int = Field(ge=0)

    completed_portfolio_projects: int = Field(ge=0)

    projects_with_github: int = Field(ge=0)

    deployed_projects: int = Field(ge=0)

    documented_projects: int = Field(ge=0)

    average_progress: float = Field(
        ge=0,
        le=100
    )

    completion_percentage: float = Field(
        ge=0,
        le=100
    )
    # ==========================================
# RESOURCE STATISTICS
# ==========================================

class ResourceStatistics(BaseSchema):

    total_resources: int = Field(ge=0)

    not_started_resources: int = Field(ge=0)

    in_progress_resources: int = Field(ge=0)

    completed_resources: int = Field(ge=0)

    bookmarked_resources: int = Field(ge=0)

    free_resources: int = Field(ge=0)

    paid_resources: int = Field(ge=0)

    average_progress: float = Field(
        ge=0,
        le=100
    )

    completion_percentage: float = Field(
        ge=0,
        le=100
    )

    total_estimated_hours: Decimal = Field(ge=0)

    completed_estimated_hours: Decimal = Field(ge=0)

    # ==========================================
# CAREER DEADLINE
# ==========================================

class CareerDeadline(BaseSchema):

    entity_id: int

    entity_type: Literal[
        "career_goal",
        "roadmap",
        "roadmap_step",
        "project"
    ]

    title: str

    deadline: date

    priority: Literal[
        "low",
        "medium",
        "high"
    ] | None = None

    status: str

    days_remaining: int

    is_overdue: bool# ==========================================
# SKILL GAP ANALYSIS
# ==========================================

class SkillGapItem(BaseSchema):

    student_skill_id: int

    skill_id: int

    skill_name: str

    category: str

    proficiency_level: str

    status: str

    current_progress: float = Field(
        ge=0,
        le=100
    )

    target_progress: float = Field(
        ge=0,
        le=100
    )

    gap_percentage: float = Field(
        ge=0,
        le=100
    )

    confidence_rating: int | None = Field(
        default=None,
        ge=1,
        le=5
    )

    priority: Literal[
        "low",
        "medium",
        "high",
        "critical"
    ]

    last_practiced_at: datetime | None = None

    recommendation: str


class SkillGapResponse(BaseSchema):

    total_target_skills: int = Field(ge=0)

    completed_target_skills: int = Field(ge=0)

    skills_with_gap: int = Field(ge=0)

    skills_needing_revision: int = Field(ge=0)

    critical_gaps: int = Field(ge=0)

    average_gap_percentage: float = Field(
        ge=0,
        le=100
    )

    gaps: list[SkillGapItem]

    # ==========================================
# CAREER READINESS COMPONENT
# ==========================================

class CareerReadinessComponent(BaseSchema):

    component: str

    score: float = Field(
        ge=0,
        le=100
    )

    weight: float = Field(
        gt=0,
        le=100
    )

    weighted_score: float = Field(
        ge=0,
        le=100
    )

    has_data: bool
    # ==========================================
# CAREER READINESS RESPONSE
# ==========================================

class CareerReadinessResponse(BaseSchema):

    readiness_score: float | None = Field(
        default=None,
        ge=0,
        le=100
    )

    data_coverage_percentage: float = Field(
        ge=0,
        le=100
    )

    readiness_level: Literal[
        "insufficient_data",
        "beginner",
        "developing",
        "intermediate",
        "advanced",
        "strong"
    ]

    components: list[CareerReadinessComponent]

    strengths: list[str]

    improvement_areas: list[str]

    calculated_at: datetime
    # ==========================================
# CAREER DASHBOARD RESPONSE
# ==========================================

class CareerDashboardResponse(BaseSchema):

    user_id: int

    career_goals: CareerGoalStatistics

    skills: StudentSkillStatistics

    roadmaps: RoadmapStatistics

    projects: ProjectStatistics

    resources: ResourceStatistics

    readiness: CareerReadinessResponse

    upcoming_deadlines: list[CareerDeadline]

    overdue_deadlines: list[CareerDeadline]

    generated_at: datetime    
    # ==========================================
# CAREER DEADLINES RESPONSE
# ==========================================

class CareerDeadlinesResponse(BaseSchema):

    upcoming_deadlines: list[CareerDeadline]

    overdue_deadlines: list[CareerDeadline]