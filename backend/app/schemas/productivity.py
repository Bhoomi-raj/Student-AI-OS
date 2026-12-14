from datetime import date, datetime, time
from typing import Literal,Any
from app.schemas.productivity_settings import (
    ProductivitySettingsResponse
)
from pydantic import BaseModel, Field

from app.schemas.task import TaskResponse
from app.schemas.goal import GoalResponse
from app.schemas.reminder import ReminderResponse

from app.schemas.study_session import (
    StudySessionResponse
)

from app.schemas.study_plan import (
    StudyPlanResponse
)


# =====================================
# TASK STATISTICS
# =====================================

class TaskStatistics(BaseModel):

    total_tasks: int = 0

    pending_tasks: int = 0

    in_progress_tasks: int = 0

    completed_tasks: int = 0

    cancelled_tasks: int = 0

    overdue_tasks: int = 0

    high_priority_tasks: int = 0

    completion_percentage: float = 0


# =====================================
# STUDY STATISTICS
# =====================================

class StudyStatistics(BaseModel):

    total_sessions: int = 0

    completed_sessions: int = 0

    total_study_minutes: int = 0

    today_study_minutes: int = 0

    weekly_study_minutes: int = 0

    monthly_study_minutes: int = 0

    average_session_minutes: float = 0

    average_focus_rating: float | None = None

    current_streak: int = 0

    longest_streak: int = 0

    pomodoro_sessions: int = 0
    focus_minutes: int = 0
    daily_target_minutes: int = 360
    weekly_target_minutes: int = 1800
    daily_target_percentage: float = 0
    weekly_target_percentage: float = 0


# =====================================
# GOAL STATISTICS
# =====================================

class GoalStatistics(BaseModel):

    total_goals: int = 0

    pending_goals: int = 0

    in_progress_goals: int = 0

    completed_goals: int = 0

    cancelled_goals: int = 0

    overdue_goals: int = 0

    average_progress: float = 0


# =====================================
# REMINDER STATISTICS
# =====================================

class ReminderStatistics(BaseModel):

    total_reminders: int = 0

    pending_reminders: int = 0

    sent_reminders: int = 0

    cancelled_reminders: int = 0

    due_reminders: int = 0
    completed_reminders: int = 0
    snoozed_reminders: int = 0
    total_snoozes: int = 0


# =====================================
# STUDY PLAN STATISTICS
# =====================================

class StudyPlanStatistics(BaseModel):

    total_plans: int = 0

    active_plans: int = 0

    upcoming_plans: int = 0

    completed_plans: int = 0

    cancelled_plans: int = 0

    total_items: int = 0

    completed_items: int = 0
    break_items: int = 0
    skipped_items: int = 0
    eligible_items: int = 0
    resolved_percentage: float = 0

    completion_percentage: float = 0


# =====================================
# DAILY ACTIVITY
# =====================================

class DailyStudyActivity(BaseModel):

    date: date

    study_minutes: int = 0

    completed_tasks: int = 0

    completed_sessions: int = 0


class CategoryStudyActivity(BaseModel):

    category: str

    study_minutes: int = 0

    total_sessions: int = 0


# =====================================
# PRODUCTIVITY INSIGHTS
# =====================================

class ProductivityInsight(BaseModel):

    category: Literal[
        "task",
        "study",
        "goal",
        "reminder",
        "planner",
        "general"
    ]

    priority: Literal[
        "low",
        "medium",
        "high"
    ]

    title: str

    message: str


# =====================================
# PRODUCTIVITY ANALYTICS
# =====================================

class ProductivityAnalyticsResponse(BaseModel):

    tasks: TaskStatistics

    study: StudyStatistics

    goals: GoalStatistics

    reminders: ReminderStatistics

    study_plans: StudyPlanStatistics

    weekly_activity: list[DailyStudyActivity] = Field(
        default_factory=list
    )

    monthly_activity: list[DailyStudyActivity] = Field(
        default_factory=list
    )

    category_activity: list[CategoryStudyActivity] = Field(
        default_factory=list
    )

    insights: list[ProductivityInsight] = Field(
        default_factory=list
    )


# =====================================
# PRODUCTIVITY OVERVIEW
# =====================================

class ProductivityOverviewResponse(BaseModel):
    settings: ProductivitySettingsResponse | None = None
    tasks: list[TaskResponse] = Field(
        default_factory=list
    )

    study_sessions: list[StudySessionResponse] = Field(
        default_factory=list
    )

    goals: list[GoalResponse] = Field(
        default_factory=list
    )

    reminders: list[ReminderResponse] = Field(
        default_factory=list
    )

    study_plans: list[StudyPlanResponse] = Field(
        default_factory=list
    )

    analytics: ProductivityAnalyticsResponse
