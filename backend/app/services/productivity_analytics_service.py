from collections import defaultdict
from datetime import date, datetime, timedelta

from sqlalchemy.orm import Session

from app.repositories import productivity_repository as repository

from app.services.productivity_service import (
    calculate_session_duration,
    study_session_response,
    study_plan_response
)

from app.schemas.task import TaskResponse
from app.schemas.goal import GoalResponse
from app.schemas.reminder import ReminderResponse

from app.schemas.productivity import (
    TaskStatistics,
    StudyStatistics,
    GoalStatistics,
    ReminderStatistics,
    StudyPlanStatistics,
    DailyStudyActivity,
    CategoryStudyActivity,
    ProductivityInsight,
    ProductivityAnalyticsResponse,
    ProductivityOverviewResponse
)


# ==========================================
# COMMON ANALYTICS UTILITIES
# ==========================================

def calculate_percentage(value, total):

    if total <= 0:
        return 0.0

    return round((value / total) * 100, 2)


def get_completed_sessions(sessions):

    return [
        session
        for session in sessions
        if session.status == "completed"
        and session.end_time is not None
    ]


# ==========================================
# TASK ANALYTICS
# ==========================================

def calculate_task_statistics(tasks, now):

    total = len(tasks)

    pending = sum(
        task.status == "pending"
        for task in tasks
    )

    in_progress = sum(
        task.status == "in_progress"
        for task in tasks
    )

    completed = sum(
        task.status == "completed"
        for task in tasks
    )

    cancelled = sum(
        task.status == "cancelled"
        for task in tasks
    )

    overdue = sum(
        task.deadline is not None
        and task.deadline < now
        and task.status in {
            "pending",
            "in_progress"
        }
        for task in tasks
    )

    high_priority = sum(
        task.priority in {"high", "urgent"}
        and task.status in {
            "pending",
            "in_progress"
        }
        for task in tasks
    )

    return TaskStatistics(
        total_tasks=total,
        pending_tasks=pending,
        in_progress_tasks=in_progress,
        completed_tasks=completed,
        cancelled_tasks=cancelled,
        overdue_tasks=overdue,
        high_priority_tasks=high_priority,
        completion_percentage=calculate_percentage(
            completed,
            total - cancelled
        )
    )


# ==========================================
# STUDY STREAKS
# ==========================================

def calculate_study_streaks(sessions, today):

    study_dates = {
        session.start_time.date()
        for session in get_completed_sessions(sessions)
        if calculate_session_duration(session) > 0
        and session.start_time.date() <= today
    }

    if not study_dates:
        return 0, 0

    current_streak = 0

    current_date = today

    # Today's session may not be completed yet.

    if current_date not in study_dates:
        current_date -= timedelta(days=1)

    while current_date in study_dates:

        current_streak += 1

        current_date -= timedelta(days=1)

    sorted_dates = sorted(study_dates)

    longest_streak = 1
    running_streak = 1

    for index in range(1, len(sorted_dates)):

        difference = (
            sorted_dates[index]
            - sorted_dates[index - 1]
        ).days

        if difference == 1:
            running_streak += 1

        else:
            running_streak = 1

        longest_streak = max(
            longest_streak,
            running_streak
        )

    return current_streak, longest_streak


# ==========================================
# STUDY SESSION ANALYTICS
# ==========================================

def calculate_study_statistics(sessions, today):

    completed = get_completed_sessions(sessions)

    week_start = today - timedelta(
        days=today.weekday()
    )

    month_start = today.replace(day=1)

    total_minutes = 0
    today_minutes = 0
    weekly_minutes = 0
    monthly_minutes = 0

    focus_ratings = []

    pomodoro_sessions = 0

    for session in completed:

        duration = calculate_session_duration(
            session
        )

        session_date = session.start_time.date()

        total_minutes += duration

        if session_date == today:
            today_minutes += duration

        if week_start <= session_date <= today:
            weekly_minutes += duration

        if month_start <= session_date <= today:
            monthly_minutes += duration

        if session.focus_rating is not None:

            focus_ratings.append(
                session.focus_rating
            )

        if session.session_type == "pomodoro":

            pomodoro_sessions += 1

    current_streak, longest_streak = (
        calculate_study_streaks(
            completed,
            today
        )
    )

    average_session = (
        round(total_minutes / len(completed))
        if completed
        else 0
    )

    average_focus = (
        round(
            sum(focus_ratings) / len(focus_ratings),
            2
        )
        if focus_ratings
        else None
    )

    return StudyStatistics(
        total_sessions=len(sessions),
        completed_sessions=len(completed),
        total_study_minutes=total_minutes,
        today_study_minutes=today_minutes,
        weekly_study_minutes=weekly_minutes,
        monthly_study_minutes=monthly_minutes,
        average_session_minutes=average_session,
        average_focus_rating=average_focus,
        current_streak=current_streak,
        longest_streak=longest_streak,
        pomodoro_sessions=pomodoro_sessions
    )


# ==========================================
# GOAL ANALYTICS
# ==========================================

def calculate_goal_statistics(goals, today):

    active_goals = [
        goal
        for goal in goals
        if goal.status != "cancelled"
    ]

    average_progress = (
        round(
            sum(
                float(goal.progress_percentage)
                for goal in active_goals
            ) / len(active_goals),
            2
        )
        if active_goals
        else 0
    )

    return GoalStatistics(
        total_goals=len(goals),

        pending_goals=sum(
            goal.status == "pending"
            for goal in goals
        ),

        in_progress_goals=sum(
            goal.status == "in_progress"
            for goal in goals
        ),

        completed_goals=sum(
            goal.status == "completed"
            for goal in goals
        ),

        cancelled_goals=sum(
            goal.status == "cancelled"
            for goal in goals
        ),

        overdue_goals=sum(
            goal.target_date is not None
            and goal.target_date < today
            and goal.status in {
                "pending",
                "in_progress"
            }
            for goal in goals
        ),

        average_progress=average_progress
    )


# ==========================================
# REMINDER ANALYTICS
# ==========================================

def calculate_reminder_statistics(reminders, now):
    completed_reminders = sum(
    1
    for reminder in reminders
    if reminder.status == "completed"
)

    return ReminderStatistics(
        completed_reminders=completed_reminders,
        total_reminders=len(reminders),

        pending_reminders=sum(
            reminder.status == "pending"
            for reminder in reminders
        ),

        sent_reminders=sum(
            reminder.status == "sent"
            for reminder in reminders
        ),

        cancelled_reminders=sum(
            reminder.status == "cancelled"
            for reminder in reminders
        ),

        due_reminders=sum(
            reminder.status == "pending"
            and reminder.reminder_time <= now
            for reminder in reminders
        )
    )


# ==========================================
# STUDY PLAN ANALYTICS
# ==========================================
def calculate_study_plan_statistics(plans):

    # ==========================================
    # Plan-level statistics
    # ==========================================

    total_plans = len(plans)

    active_plans = sum(
        1 for plan in plans
        if plan.status == "active"
    )

    upcoming_plans = sum(
        1 for plan in plans
        if plan.status == "upcoming"
    )

    completed_plans = sum(
        1 for plan in plans
        if plan.status == "completed"
    )

    cancelled_plans = sum(
        1 for plan in plans
        if plan.status == "cancelled"
    )

    # ==========================================
    # Item-level statistics
    # ==========================================

    all_items = [
        item
        for plan in plans
        for item in plan.items
    ]

    total_items = len(all_items)

    break_items = sum(
        1
        for item in all_items
        if item.block_type == "break"
    )

    eligible_items = [
        item
        for item in all_items
        if item.block_type == "study"
        and item.status != "cancelled"
    ]

    completed_items = sum(
        1
        for item in eligible_items
        if item.status == "completed"
    )

    skipped_items = sum(
        1
        for item in eligible_items
        if item.status == "skipped"
    )

    # ==========================================
    # Completion calculations
    # ==========================================

    completion_percentage = (
        round(
            completed_items / len(eligible_items) * 100,
            2,
        )
        if eligible_items
        else 0.0
    )

    resolved_percentage = (
        round(
            (completed_items + skipped_items)
            / len(eligible_items) * 100,
            2,
        )
        if eligible_items
        else 0.0
    )

    # ==========================================
    # Return analytics response
    # ==========================================

    return StudyPlanStatistics(
        total_plans=total_plans,
        active_plans=active_plans,
        upcoming_plans=upcoming_plans,
        completed_plans=completed_plans,
        cancelled_plans=cancelled_plans,
        total_items=total_items,
        completed_items=completed_items,
        break_items=break_items,
        skipped_items=skipped_items,
        eligible_items=len(eligible_items),
        completion_percentage=completion_percentage,
        resolved_percentage=resolved_percentage,
    )


# ==========================================
# DAILY ACTIVITY ANALYTICS
# ==========================================

def calculate_daily_activity(
    tasks,
    sessions,
    today,
    days=7
):

    start_date = today - timedelta(
        days=days - 1
    )

    activity = {}

    for offset in range(days):

        activity_date = start_date + timedelta(
            days=offset
        )

        activity[activity_date] = {
            "study_minutes": 0,
            "completed_tasks": 0,
            "completed_sessions": 0
        }

    for session in get_completed_sessions(sessions):

        session_date = session.start_time.date()

        if session_date in activity:

            activity[session_date]["study_minutes"] += (
                calculate_session_duration(session)
            )

            activity[session_date]["completed_sessions"] += 1

    for task in tasks:

        if (
            task.status == "completed"
            and task.completed_at is not None
        ):

            completed_date = task.completed_at.date()

            if completed_date in activity:

                activity[completed_date]["completed_tasks"] += 1

    return [
        DailyStudyActivity(
            date=activity_date,
            **values
        )
        for activity_date, values in activity.items()
    ]


# ==========================================
# CATEGORY-WISE STUDY ANALYTICS
# ==========================================

def calculate_category_activity(sessions):

    categories = defaultdict(
        lambda: {
            "study_minutes": 0,
            "total_sessions": 0
        }
    )

    for session in get_completed_sessions(sessions):

        categories[session.category]["study_minutes"] += (
            calculate_session_duration(session)
        )

        categories[session.category]["total_sessions"] += 1

    return [
        CategoryStudyActivity(
            category=category,
            **values
        )
        for category, values in sorted(
            categories.items(),
            key=lambda item: item[1]["study_minutes"],
            reverse=True
        )
    ]


# ==========================================
# INTELLIGENT PRODUCTIVITY INSIGHTS
# ==========================================

def generate_productivity_insights(
    task_stats,
    study_stats,
    goal_stats,
    reminder_stats,
    plan_stats
):

    insights = []

    if task_stats.overdue_tasks > 0:

        insights.append(
            ProductivityInsight(
                category="task",
                priority="high",
                title="Overdue tasks need attention",
                message=(
                    f"You have {task_stats.overdue_tasks} "
                    "overdue tasks. Prioritize them today."
                )
            )
        )

    if task_stats.high_priority_tasks > 0:

        insights.append(
            ProductivityInsight(
                category="task",
                priority="medium",
                title="Focus on important tasks",
                message=(
                    f"You have {task_stats.high_priority_tasks} "
                    "high-priority unfinished tasks."
                )
            )
        )

    if study_stats.today_study_minutes == 0:

        insights.append(
            ProductivityInsight(
                category="study",
                priority="medium",
                title="Start a study session",
                message=(
                    "No completed study sessions recorded "
                    "today. Try a 25-minute focus session."
                )
            )
        )

    if study_stats.current_streak >= 3:

        insights.append(
            ProductivityInsight(
                category="study",
                priority="low",
                title="Maintain your study streak",
                message=(
                    f"You have studied for "
                    f"{study_stats.current_streak} "
                    "consecutive days."
                )
            )
        )

    if (
        study_stats.average_focus_rating is not None
        and study_stats.average_focus_rating < 3
    ):

        insights.append(
            ProductivityInsight(
                category="study",
                priority="medium",
                title="Improve your focus",
                message=(
                    "Your average focus rating is low. "
                    "Try shorter distraction-free sessions."
                )
            )
        )

    if goal_stats.overdue_goals > 0:

        insights.append(
            ProductivityInsight(
                category="goal",
                priority="high",
                title="Review overdue goals",
                message=(
                    f"{goal_stats.overdue_goals} goals "
                    "have passed their target date."
                )
            )
        )

    if reminder_stats.due_reminders > 0:

        insights.append(
            ProductivityInsight(
                category="reminder",
                priority="high",
                title="Pending reminders",
                message=(
                    f"{reminder_stats.due_reminders} "
                    "reminders require your attention."
                )
            )
        )

    if plan_stats.active_plans == 0:

        insights.append(
            ProductivityInsight(
                category="planner",
                priority="low",
                title="Create a study plan",
                message=(
                    "Organize your upcoming study sessions "
                    "using a structured study plan."
                )
            )
        )

    if not insights:

        insights.append(
            ProductivityInsight(
                category="general",
                priority="low",
                title="Keep building consistency",
                message=(
                    "Continue tracking your tasks, "
                    "study sessions and goals."
                )
            )
        )

    priority_order = {
        "high": 0,
        "medium": 1,
        "low": 2
    }

    return sorted(
        insights,
        key=lambda insight: priority_order[
            insight.priority
        ]
    )


# ==========================================
# LOAD PRODUCTIVITY DATA
# ==========================================

def load_productivity_data(
    db: Session,
    user_id: int
):

    return {
        "tasks": repository.get_tasks(
            db, user_id
        ),

        "study_sessions": repository.get_study_sessions(
            db, user_id
        ),

        "goals": repository.get_goals(
            db, user_id
        ),

        "reminders": repository.get_reminders(
            db, user_id
        ),

        "study_plans": repository.get_study_plans(
            db, user_id
        )
    }


# ==========================================
# BUILD PRODUCTIVITY ANALYTICS
# ==========================================

def build_productivity_analytics(data):

    now = datetime.now()
    today = now.date()

    task_stats = calculate_task_statistics(
        data["tasks"],
        now
    )

    study_stats = calculate_study_statistics(
        data["study_sessions"],
        today
    )

    goal_stats = calculate_goal_statistics(
        data["goals"],
        today
    )

    reminder_stats = calculate_reminder_statistics(
        data["reminders"],
        now
    )

    plan_stats = calculate_study_plan_statistics(
        data["study_plans"]
    )

    weekly_activity = calculate_daily_activity(
        data["tasks"],
        data["study_sessions"],
        today,
        days=7
    )

    monthly_activity = calculate_daily_activity(
        data["tasks"],
        data["study_sessions"],
        today,
        days=30
    )

    category_activity = calculate_category_activity(
        data["study_sessions"]
    )

    insights = generate_productivity_insights(
        task_stats,
        study_stats,
        goal_stats,
        reminder_stats,
        plan_stats
    )

    return ProductivityAnalyticsResponse(
        tasks=task_stats,
        study=study_stats,
        goals=goal_stats,
        reminders=reminder_stats,
        study_plans=plan_stats,
        weekly_activity=weekly_activity,
        monthly_activity=monthly_activity,
        category_activity=category_activity,
        insights=insights
    )


# ==========================================
# PUBLIC ANALYTICS SERVICE
# ==========================================

def get_productivity_analytics(
    db: Session,
    user_id: int
):

    data = load_productivity_data(
        db,
        user_id
    )

    return build_productivity_analytics(data)


# ==========================================
# UNIFIED PRODUCTIVITY OVERVIEW
# ==========================================

def get_productivity_overview(
    db: Session,
    user_id: int
):

    data = load_productivity_data(
        db,
        user_id
    )

    analytics = build_productivity_analytics(
        data
    )

    return ProductivityOverviewResponse(

        tasks=[
            TaskResponse.model_validate(task)
            for task in data["tasks"]
        ],

        study_sessions=[
            study_session_response(session)
            for session in data["study_sessions"]
        ],

        goals=[
            GoalResponse.model_validate(goal)
            for goal in data["goals"]
        ],

        reminders=[
            ReminderResponse.model_validate(reminder)
            for reminder in data["reminders"]
        ],

        study_plans=[
            study_plan_response(plan)
            for plan in data["study_plans"]
        ],

        analytics=analytics
    )