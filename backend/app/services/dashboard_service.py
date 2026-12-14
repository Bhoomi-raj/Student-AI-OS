
from datetime import (
    datetime,
    date,
    time,
    timedelta,
    timezone
)

from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.database.base import Base

import app.models

from app.services import (
    career_analytics_service,
    ai_chat_service
)

from app.schemas.dashboard import (
    DashboardProfile,
    AcademicDashboardSummary,
    ProductivityDashboardSummary,
    CareerDashboardSummary,
    AIDashboardSummary,
    DashboardAlert,
    DashboardDeadline,
    StudentDashboardResponse
)


# ==========================================
# HELPERS
# ==========================================

def utc_now():

    return datetime.now(timezone.utc).replace(
        tzinfo=None
    )


def table(name):

    return Base.metadata.tables[name]


def percentage(numerator, denominator):

    if not denominator:
        return 0.0

    return round(
        numerator / denominator * 100,
        2
    )


def count_rows(db, source, *conditions):

    statement = (
        select(func.count())
        .select_from(source)
        .where(*conditions)
    )

    return db.scalar(statement) or 0


def get_rows(db, statement):

    return db.execute(
        statement
    ).mappings().all()


# ==========================================
# PROFILE SUMMARY
# ==========================================

def build_profile_summary(
    db: Session,
    user_id: int
):

    profiles = table("student_profiles")

    fields = [
        "full_name",
        "college_name",
        "degree",
        "branch",
        "current_semester",
        "graduation_year"
    ]

    statement = select(
        *[profiles.c[field] for field in fields]
    ).where(
        profiles.c.user_id == user_id
    )

    profile = db.execute(
        statement
    ).mappings().first()

    return DashboardProfile(
        user_id=user_id,
        **(dict(profile) if profile else {})
    )


# ==========================================
# ACADEMIC SUMMARY
# ==========================================

def build_academic_summary(
    db: Session,
    user_id: int
):

    semesters = table("semesters")
    subjects = table("subjects")
    attendance = table("attendance")
    exams = table("exams")
    assignments = table("assignments")
    marks = table("marks")

    today = date.today()

    subject_join = subjects.join(
        semesters,
        subjects.c.semester_id ==
        semesters.c.semester_id
    )

    ownership = semesters.c.user_id == user_id

    current_semester = (
        semesters.c.status == "ongoing"
    )

    total_subjects = count_rows(
        db,
        subject_join,
        ownership,
        current_semester
    )

    attendance_join = attendance.join(
        subject_join,
        attendance.c.subject_id ==
        subjects.c.subject_id
    )

    attendance_statement = (
        select(
            subjects.c.subject_id,
            attendance.c.status,
            func.count().label("total")
        )
        .select_from(attendance_join)
        .where(
            ownership,
            current_semester,
            attendance.c.status.in_(
                ["present", "absent"]
            )
        )
        .group_by(
            subjects.c.subject_id,
            attendance.c.status
        )
    )

    attendance_rows = get_rows(
        db,
        attendance_statement
    )

    subject_attendance = {}

    for row in attendance_rows:

        subject_id = row["subject_id"]

        item = subject_attendance.setdefault(
            subject_id,
            {"present": 0, "absent": 0}
        )

        item[row["status"]] = row["total"]

    attended = sum(
        item["present"]
        for item in subject_attendance.values()
    )

    total_lectures = sum(
        item["present"] + item["absent"]
        for item in subject_attendance.values()
    )

    subjects_at_risk = sum(
        1
        for item in subject_attendance.values()
        if percentage(
            item["present"],
            item["present"] + item["absent"]
        ) < 75
    )

    exam_join = exams.join(
        subject_join,
        exams.c.subject_id ==
        subjects.c.subject_id
    )

    upcoming_exams = count_rows(
        db,
        exam_join,
        ownership,
        exams.c.exam_date >= today,
        exams.c.exam_date <= (
            today + timedelta(days=30)
        )
    )

    assignment_join = assignments.join(
        subject_join,
        assignments.c.subject_id ==
        subjects.c.subject_id
    )

    pending_assignments = count_rows(
        db,
        assignment_join,
        ownership,
        assignments.c.submitted_at.is_(None),
        assignments.c.status.notin_(
            [
                "completed",
                "submitted",
                "cancelled",
                "graded"
            ]
        )
    )

    marks_join = marks.join(
        exam_join,
        marks.c.exam_id == exams.c.exam_id
    )

    average_marks = db.scalar(
        select(
            func.avg(
                marks.c.marks_obtained
                * 100.0
                / func.nullif(
                    exams.c.total_marks,
                    0
                )
            )
        )
        .select_from(marks_join)
        .where(
            ownership,
            current_semester
        )
    )

    return AcademicDashboardSummary(

        total_subjects=total_subjects,

        total_lectures=total_lectures,

        attended_lectures=attended,

        attendance_percentage=(
            percentage(attended, total_lectures)
            if total_lectures else None
        ),

        subjects_at_risk=subjects_at_risk,

        upcoming_exams=upcoming_exams,

        pending_assignments=pending_assignments,

        average_exam_percentage=(
            round(float(average_marks), 2)
            if average_marks is not None
            else None
        )
    )


# ==========================================
# STUDY DURATION HELPER
# ==========================================

def calculate_study_minutes(
    db: Session,
    user_id: int,
    start_time: datetime,
    end_time: datetime
):

    sessions = table("study_sessions")

    statement = select(
        sessions.c.start_time,
        sessions.c.end_time,
        sessions.c.break_minutes
    ).where(
        sessions.c.user_id == user_id,
        sessions.c.status == "completed",
        sessions.c.start_time >= start_time,
        sessions.c.start_time < end_time,
        sessions.c.end_time.is_not(None),
        sessions.c.end_time <= end_time
    )

    rows = get_rows(db, statement)

    total = 0

    for row in rows:

        duration = (
            row["end_time"] - row["start_time"]
        ).total_seconds() / 60

        duration -= row["break_minutes"] or 0

        total += max(0, duration)

    return round(total, 2)


# ==========================================
# PRODUCTIVITY SUMMARY
# ==========================================

def build_productivity_summary(
    db: Session,
    user_id: int
):

    tasks = table("tasks")
    goals = table("goals")
    reminders = table("reminders")
    plans = table("study_plans")
    settings = table("productivity_settings")

    now = utc_now()

    today_start = datetime.combine(
        now.date(),
        time.min
    )

    week_start = today_start - timedelta(
        days=now.weekday()
    )

    task_owner = tasks.c.user_id == user_id

    goal_owner = goals.c.user_id == user_id

    active_task_status = tasks.c.status.in_(
        ["pending", "in_progress"]
    )

    preferences = db.execute(
        select(
            settings.c.daily_study_goal,
            settings.c.weekly_study_goal
        ).where(
            settings.c.user_id == user_id
        )
    ).mappings().first()

    daily_goal = (
        preferences["daily_study_goal"]
        if preferences else 360
    )

    weekly_goal = (
        preferences["weekly_study_goal"]
        if preferences else 1800
    )

    today_minutes = calculate_study_minutes(
        db,
        user_id,
        today_start,
        now
    )

    weekly_minutes = calculate_study_minutes(
        db,
        user_id,
        week_start,
        now
    )

    return ProductivityDashboardSummary(

        total_tasks=count_rows(
            db, tasks, task_owner
        ),

        pending_tasks=count_rows(
            db,
            tasks,
            task_owner,
            active_task_status
        ),

        completed_tasks=count_rows(
            db,
            tasks,
            task_owner,
            tasks.c.status == "completed"
        ),

        overdue_tasks=count_rows(
            db,
            tasks,
            task_owner,
            active_task_status,
            tasks.c.deadline < now
        ),

        active_goals=count_rows(
            db,
            goals,
            goal_owner,
            goals.c.status.in_(
                ["pending", "in_progress"]
            )
        ),

        completed_goals=count_rows(
            db,
            goals,
            goal_owner,
            goals.c.status == "completed"
        ),

        today_study_minutes=today_minutes,

        weekly_study_minutes=weekly_minutes,

        daily_study_goal=daily_goal,

        weekly_study_goal=weekly_goal,

        daily_goal_percentage=percentage(
            today_minutes,
            daily_goal
        ),

        weekly_goal_percentage=percentage(
            weekly_minutes,
            weekly_goal
        ),

        active_study_plans=count_rows(
            db,
            plans,
            plans.c.user_id == user_id,
            plans.c.status == "active"
        ),

        upcoming_reminders=count_rows(
            db,
            reminders,
            reminders.c.user_id == user_id,
            reminders.c.status == "pending",
            reminders.c.reminder_time >= now,
            reminders.c.reminder_time <= (
                now + timedelta(days=7)
            )
        )
    )


# ==========================================
# CAREER SUMMARY
# ==========================================

def build_career_summary(dashboard):

    return CareerDashboardSummary(

        total_career_goals=(
            dashboard.career_goals.total_goals
        ),

        achieved_career_goals=(
            dashboard.career_goals.achieved_goals
        ),

        total_skills=(
            dashboard.skills.total_skills
        ),

        completed_skills=(
            dashboard.skills.completed_skills
        ),

        target_skills=(
            dashboard.skills.target_skills
        ),

        completed_target_skills=(
            dashboard.skills.completed_target_skills
        ),

        total_projects=(
            dashboard.projects.total_projects
        ),

        completed_projects=(
            dashboard.projects.completed_projects
        ),

        total_roadmaps=(
            dashboard.roadmaps.total_roadmaps
        ),

        completed_roadmaps=(
            dashboard.roadmaps.completed_roadmaps
        ),

        career_readiness_score=(
            dashboard.readiness.readiness_score
        ),

        career_readiness_level=(
            dashboard.readiness.readiness_level
        )
    )


# ==========================================
# AI SUMMARY
# ==========================================

def build_ai_summary(
    db: Session,
    user_id: int
):

    conversations = table("ai_conversations")
    messages = table("ai_messages")
    recommendations = table("ai_recommendations")

    now = utc_now()

    message_join = messages.join(
        conversations,
        messages.c.conversation_id ==
        conversations.c.conversation_id
    )

    recommendation_owner = (
        recommendations.c.user_id == user_id
    )

    pending = (
        recommendations.c.status == "pending"
    )

    not_expired = (
        recommendations.c.expires_at.is_(None)
        | (recommendations.c.expires_at > now)
    )

    return AIDashboardSummary(

        total_conversations=count_rows(
            db,
            conversations,
            conversations.c.user_id == user_id
        ),

        total_messages=count_rows(
            db,
            message_join,
            conversations.c.user_id == user_id,
            messages.c.role.in_(
                ["user", "assistant"]
            )
        ),

        pending_recommendations=count_rows(
            db,
            recommendations,
            recommendation_owner,
            pending,
            not_expired
        ),

        critical_recommendations=count_rows(
            db,
            recommendations,
            recommendation_owner,
            pending,
            not_expired,
            recommendations.c.priority == "critical"
        ),

        accepted_recommendations=count_rows(
            db,
            recommendations,
            recommendation_owner,
            recommendations.c.status == "accepted"
        ),

        completed_recommendations=count_rows(
            db,
            recommendations,
            recommendation_owner,
            recommendations.c.status == "completed"
        ),

        ai_available=(
            ai_chat_service
            .get_chat_availability()
            .available
        )
    )


# ==========================================
# DASHBOARD ALERTS
# ==========================================

def build_dashboard_alerts(
    academic,
    productivity,
    career,
    ai
):

    alerts = []

    if academic.subjects_at_risk > 0:

        alerts.append(
            DashboardAlert(
                title="Attendance warning",
                description=(
                    f"{academic.subjects_at_risk} "
                    "subject(s) have attendance below 75%."
                ),
                category="academic",
                priority="critical"
            )
        )

    if academic.upcoming_exams > 0:

        alerts.append(
            DashboardAlert(
                title="Upcoming examinations",
                description=(
                    f"You have {academic.upcoming_exams} "
                    "exam(s) in the next 30 days."
                ),
                category="academic",
                priority="high"
            )
        )

    if productivity.overdue_tasks > 0:

        alerts.append(
            DashboardAlert(
                title="Overdue tasks",
                description=(
                    f"You have {productivity.overdue_tasks} "
                    "unfinished overdue task(s)."
                ),
                category="productivity",
                priority="high"
            )
        )

    remaining_skills = (
        career.target_skills
        - career.completed_target_skills
    )

    if remaining_skills > 0:

        alerts.append(
            DashboardAlert(
                title="Target skill progress",
                description=(
                    f"{remaining_skills} target skill(s) "
                    "still need attention."
                ),
                category="career",
                priority="medium"
            )
        )

    if ai.critical_recommendations > 0:

        alerts.append(
            DashboardAlert(
                title="Critical AI recommendations",
                description=(
                    f"You have {ai.critical_recommendations} "
                    "critical recommendation(s)."
                ),
                category="ai",
                priority="critical"
            )
        )

    priority_order = {
        "critical": 0,
        "high": 1,
        "medium": 2,
        "low": 3
    }

    alerts.sort(
        key=lambda item: priority_order.get(
            item.priority,
            4
        )
    )

    return alerts


# ==========================================
# DEADLINE HELPERS
# ==========================================

def normalize_deadline(value):

    if isinstance(value, datetime):

        if value.tzinfo is not None:

            return value.astimezone(
                timezone.utc
            ).replace(tzinfo=None)

        return value

    return datetime.combine(
        value,
        time.max
    )


def build_dashboard_deadlines(
    db: Session,
    user_id: int,
    career_dashboard,
    upcoming_days=30
):

    now = utc_now()

    cutoff = now + timedelta(
        days=upcoming_days
    )

    deadlines = []

    tasks = table("tasks")
    exams = table("exams")
    assignments = table("assignments")
    subjects = table("subjects")
    semesters = table("semesters")

    subject_join = subjects.join(
        semesters,
        subjects.c.semester_id ==
        semesters.c.semester_id
    )

    # Task deadlines

    task_rows = get_rows(
        db,
        select(
            tasks.c.task_id,
            tasks.c.title,
            tasks.c.deadline,
            tasks.c.priority
        ).where(
            tasks.c.user_id == user_id,
            tasks.c.status.in_(
                ["pending", "in_progress"]
            ),
            tasks.c.deadline.is_not(None),
            tasks.c.deadline <= cutoff
        )
    )

    for item in task_rows:

        deadline = normalize_deadline(
            item["deadline"]
        )

        deadlines.append(
            DashboardDeadline(
                entity_id=item["task_id"],
                entity_type="task",
                title=item["title"],
                deadline=deadline,
                category="productivity",
                priority=item["priority"],
                is_overdue=deadline < now
            )
        )

    # Assignment deadlines

    assignment_rows = get_rows(
        db,
        select(
            assignments.c.assignment_id,
            assignments.c.title,
            assignments.c.deadline,
            assignments.c.priority
        )
        .select_from(
            assignments.join(
                subject_join,
                assignments.c.subject_id ==
                subjects.c.subject_id
            )
        )
        .where(
            semesters.c.user_id == user_id,
            assignments.c.submitted_at.is_(None),
            assignments.c.status.notin_(
                [
                    "completed",
                    "submitted",
                    "cancelled",
                    "graded"
                ]
            ),
            assignments.c.deadline.is_not(None),
            assignments.c.deadline <= cutoff
        )
    )

    for item in assignment_rows:

        deadline = normalize_deadline(
            item["deadline"]
        )

        deadlines.append(
            DashboardDeadline(
                entity_id=item["assignment_id"],
                entity_type="assignment",
                title=item["title"],
                deadline=deadline,
                category="academic",
                priority=item["priority"],
                is_overdue=deadline < now
            )
        )

    # Upcoming examinations

    exam_rows = get_rows(
        db,
        select(
            exams.c.exam_id,
            exams.c.exam_name,
            exams.c.exam_date,
            exams.c.start_time,
            subjects.c.subject_name
        )
        .select_from(
            exams.join(
                subject_join,
                exams.c.subject_id ==
                subjects.c.subject_id
            )
        )
        .where(
            semesters.c.user_id == user_id,
            exams.c.exam_date >= now.date(),
            exams.c.exam_date <= cutoff.date()
        )
    )

    for item in exam_rows:

        deadline = datetime.combine(
            item["exam_date"],
            item["start_time"] or time.max
        )

        if deadline < now:
            continue

        deadlines.append(
            DashboardDeadline(
                entity_id=item["exam_id"],
                entity_type="exam",
                title=(
                    f"{item['exam_name']} - "
                    f"{item['subject_name']}"
                ),
                deadline=deadline,
                category="academic",
                priority="high"
            )
        )

    # Career deadlines

    career_deadlines = (
        career_dashboard.upcoming_deadlines
        + career_dashboard.overdue_deadlines
    )

    for item in career_deadlines:

        deadlines.append(
            DashboardDeadline(
                entity_id=item.entity_id,
                entity_type=item.entity_type,
                title=item.title,
                deadline=normalize_deadline(
                    item.deadline
                ),
                category="career",
                priority=item.priority,
                is_overdue=item.is_overdue
            )
        )

    upcoming = sorted(
        [
            item for item in deadlines
            if not item.is_overdue
            and item.deadline <= cutoff
        ],
        key=lambda item: item.deadline
    )

    overdue = sorted(
        [
            item for item in deadlines
            if item.is_overdue
        ],
        key=lambda item: item.deadline
    )

    return upcoming[:20], overdue[:20]


# ==========================================
# UNIFIED STUDENT DASHBOARD
# ==========================================

def get_student_dashboard(
    db: Session,
    user_id: int,
    upcoming_days=30
):

    profile = build_profile_summary(
        db,
        user_id
    )

    academic = build_academic_summary(
        db,
        user_id
    )

    productivity = build_productivity_summary(
        db,
        user_id
    )

    career_dashboard = (
        career_analytics_service.get_career_dashboard(
            db=db,
            user_id=user_id,
            upcoming_days=upcoming_days
        )
    )

    career = build_career_summary(
        career_dashboard
    )

    ai = build_ai_summary(
        db,
        user_id
    )

    alerts = build_dashboard_alerts(
        academic,
        productivity,
        career,
        ai
    )

    upcoming, overdue = build_dashboard_deadlines(
        db,
        user_id,
        career_dashboard,
        upcoming_days
    )

    return StudentDashboardResponse(

        profile=profile,

        academic=academic,

        productivity=productivity,

        career=career,

        ai=ai,

        alerts=alerts,

        upcoming_deadlines=upcoming,

        overdue_deadlines=overdue,

        generated_at=utc_now()
    )
