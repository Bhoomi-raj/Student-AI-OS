
from datetime import datetime

from pydantic import Field

from app.schemas.common import BaseSchema


# ==========================================
# STUDENT PROFILE SUMMARY
# ==========================================

class DashboardProfile(BaseSchema):

    user_id: int

    full_name: str | None = None

    college_name: str | None = None

    degree: str | None = None

    branch: str | None = None

    current_semester: int | None = None

    graduation_year: int | None = None


# ==========================================
# ACADEMIC SUMMARY
# ==========================================

class AcademicDashboardSummary(BaseSchema):

    total_subjects: int = 0

    total_lectures: int = 0

    attended_lectures: int = 0

    attendance_percentage: float | None = None

    subjects_at_risk: int = 0

    upcoming_exams: int = 0

    pending_assignments: int = 0

    average_exam_percentage: float | None = None


# ==========================================
# PRODUCTIVITY SUMMARY
# ==========================================

class ProductivityDashboardSummary(BaseSchema):

    total_tasks: int = 0

    pending_tasks: int = 0

    completed_tasks: int = 0

    overdue_tasks: int = 0

    active_goals: int = 0

    completed_goals: int = 0

    today_study_minutes: float = 0

    weekly_study_minutes: float = 0

    daily_study_goal: int = 0

    weekly_study_goal: int = 0

    daily_goal_percentage: float = 0

    weekly_goal_percentage: float = 0

    active_study_plans: int = 0

    upcoming_reminders: int = 0


# ==========================================
# CAREER SUMMARY
# ==========================================

class CareerDashboardSummary(BaseSchema):

    total_career_goals: int = 0

    achieved_career_goals: int = 0

    total_skills: int = 0

    completed_skills: int = 0

    target_skills: int = 0

    completed_target_skills: int = 0

    total_projects: int = 0

    completed_projects: int = 0

    total_roadmaps: int = 0

    completed_roadmaps: int = 0

    career_readiness_score: float | None = None

    career_readiness_level: str = "insufficient_data"


# ==========================================
# AI SUMMARY
# ==========================================

class AIDashboardSummary(BaseSchema):

    total_conversations: int = 0

    total_messages: int = 0

    pending_recommendations: int = 0

    critical_recommendations: int = 0

    accepted_recommendations: int = 0

    completed_recommendations: int = 0

    ai_available: bool = False


# ==========================================
# DASHBOARD ALERT
# ==========================================

class DashboardAlert(BaseSchema):

    title: str

    description: str

    category: str

    priority: str

    action_url: str | None = None


# ==========================================
# DASHBOARD DEADLINE
# ==========================================

class DashboardDeadline(BaseSchema):

    entity_id: int

    entity_type: str

    title: str

    deadline: datetime

    category: str

    priority: str | None = None

    is_overdue: bool = False


# ==========================================
# OVERALL DASHBOARD RESPONSE
# ==========================================

class StudentDashboardResponse(BaseSchema):

    profile: DashboardProfile

    academic: AcademicDashboardSummary

    productivity: ProductivityDashboardSummary

    career: CareerDashboardSummary

    ai: AIDashboardSummary

    alerts: list[DashboardAlert] = Field(
        default_factory=list
    )

    upcoming_deadlines: list[DashboardDeadline] = Field(
        default_factory=list
    )

    overdue_deadlines: list[DashboardDeadline] = Field(
        default_factory=list
    )

    generated_at: datetime
