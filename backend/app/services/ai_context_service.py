
from datetime import date, datetime, timedelta, timezone
from decimal import Decimal

from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.database.base import Base

import app.models

from app.services import career_analytics_service


# ==========================================
# CONFIGURATION
# ==========================================

MAX_CONTEXT_ITEMS = 10

CONTEXT_DOMAINS = {
    "academic",
    "productivity",
    "career"
}


# ==========================================
# HELPERS
# ==========================================

def utc_now():

    return datetime.now(timezone.utc).replace(
        tzinfo=None
    )


def get_table(table_name):

    return Base.metadata.tables[table_name]


def serialize_value(value):

    if isinstance(value, Decimal):
        return float(value)

    if isinstance(value, (datetime, date)):
        return value.isoformat()

    if isinstance(value, dict):
        return {
            key: serialize_value(item)
            for key, item in value.items()
        }

    if isinstance(value, (list, tuple)):
        return [
            serialize_value(item)
            for item in value
        ]

    return value


def execute_rows(db, statement):

    rows = db.execute(statement).mappings().all()

    return [
        serialize_value(dict(row))
        for row in rows
    ]


def get_user_rows(
    db,
    table_name,
    user_id,
    fields,
    filters=None,
    order_by=None,
    limit=MAX_CONTEXT_ITEMS
):

    table = get_table(table_name)

    statement = select(
        *[table.c[field] for field in fields]
    ).where(
        table.c.user_id == user_id
    )

    if filters:
        statement = statement.where(*filters)

    if order_by is not None:
        statement = statement.order_by(order_by)

    statement = statement.limit(limit)

    return execute_rows(db, statement)


# ==========================================
# STUDENT PROFILE CONTEXT
# ==========================================

def build_profile_context(
    db: Session,
    user_id: int
):

    profiles = get_user_rows(
        db=db,
        table_name="student_profiles",
        user_id=user_id,
        fields=[
            "degree",
            "branch",
            "current_semester",
            "graduation_year"
        ],
        limit=1
    )

    return profiles[0] if profiles else {}


# ==========================================
# ACADEMIC CONTEXT
# ==========================================

def build_academic_context(
    db: Session,
    user_id: int
):

    today = date.today()

    semesters = get_table("semesters")
    subjects = get_table("subjects")
    attendance = get_table("attendance")
    exams = get_table("exams")
    assignments = get_table("assignments")
    marks = get_table("marks")

    subject_join = subjects.join(
        semesters,
        subjects.c.semester_id ==
        semesters.c.semester_id
    )

    # Current semester subjects

    subject_statement = (
        select(
            subjects.c.subject_id,
            subjects.c.subject_name,
            subjects.c.subject_code,
            subjects.c.credits,
            subjects.c.subject_type
        )
        .select_from(subject_join)
        .where(
            semesters.c.user_id == user_id,
            semesters.c.status == "ongoing"
        )
        .order_by(subjects.c.subject_name)
        .limit(MAX_CONTEXT_ITEMS)
    )

    current_subjects = execute_rows(
        db,
        subject_statement
    )

    # Upcoming exams

    exam_statement = (
        select(
            exams.c.exam_name,
            exams.c.exam_type,
            exams.c.exam_date,
            exams.c.total_marks,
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
            exams.c.exam_date >= today,
            exams.c.exam_date <= (
                today + timedelta(days=30)
            )
        )
        .order_by(exams.c.exam_date)
        .limit(MAX_CONTEXT_ITEMS)
    )

    upcoming_exams = execute_rows(
        db,
        exam_statement
    )

    # Pending assignments

    assignment_statement = (
        select(
            assignments.c.title,
            assignments.c.deadline,
            assignments.c.priority,
            assignments.c.status,
            subjects.c.subject_name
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
                ["completed", "submitted", "cancelled", "graded"]
            )
        )
        .order_by(assignments.c.deadline)
        .limit(MAX_CONTEXT_ITEMS)
    )

    pending_assignments = execute_rows(
        db,
        assignment_statement
    )

    # Attendance grouped by subject

    attendance_statement = (
        select(
            subjects.c.subject_id,
            subjects.c.subject_name,
            attendance.c.status,
            func.count().label("lecture_count")
        )
        .select_from(
            attendance.join(
                subject_join,
                attendance.c.subject_id ==
                subjects.c.subject_id
            )
        )
        .where(
            semesters.c.user_id == user_id,
            semesters.c.status == "ongoing",
            attendance.c.status.in_(
                ["present", "absent"]
            )
        )
        .group_by(
            subjects.c.subject_id,
            subjects.c.subject_name,
            attendance.c.status
        )
    )

    attendance_rows = execute_rows(
        db,
        attendance_statement
    )

    attendance_map = {}

    for row in attendance_rows:

        subject_id = row["subject_id"]

        if subject_id not in attendance_map:

            attendance_map[subject_id] = {
                "subject_name": row["subject_name"],
                "present": 0,
                "absent": 0
            }

        attendance_map[subject_id][
            row["status"]
        ] = row["lecture_count"]

    attendance_summary = []

    for item in attendance_map.values():

        total = item["present"] + item["absent"]

        percentage = (
            round(item["present"] / total * 100, 2)
            if total else None
        )

        attendance_summary.append({
            **item,
            "total_lectures": total,
            "attendance_percentage": percentage,
            "attendance_risk": (
                percentage < 75
                if percentage is not None else False
            )
        })

    attendance_summary.sort(
        key=lambda item: item["attendance_percentage"]
    )

    # Recent exam performance

    marks_statement = (
        select(
            subjects.c.subject_name,
            exams.c.exam_name,
            exams.c.exam_date,
            exams.c.total_marks,
            marks.c.marks_obtained
        )
        .select_from(
            marks.join(
                exams,
                marks.c.exam_id == exams.c.exam_id
            ).join(
                subject_join,
                exams.c.subject_id ==
                subjects.c.subject_id
            )
        )
        .where(
            semesters.c.user_id == user_id
        )
        .order_by(exams.c.exam_date.desc())
        .limit(MAX_CONTEXT_ITEMS)
    )

    recent_marks = execute_rows(
        db,
        marks_statement
    )

    for item in recent_marks:

        total_marks = item["total_marks"]
        obtained = item["marks_obtained"]

        item["percentage"] = (
            round(obtained / total_marks * 100, 2)
            if total_marks and obtained is not None
            else None
        )

    return {
        "current_subjects": current_subjects,
        "upcoming_exams": upcoming_exams,
        "pending_assignments": pending_assignments,
        "attendance_summary": (
            attendance_summary[:MAX_CONTEXT_ITEMS]
        ),
        "recent_exam_performance": recent_marks
    }


# ==========================================
# PRODUCTIVITY CONTEXT
# ==========================================

def build_productivity_context(
    db: Session,
    user_id: int
):

    tasks = get_table("tasks")
    goals = get_table("goals")
    sessions = get_table("study_sessions")
    reminders = get_table("reminders")
    plans = get_table("study_plans")
    settings = get_table("productivity_settings")

    now = utc_now()

    # Active tasks

    pending_tasks = get_user_rows(
        db=db,
        table_name="tasks",
        user_id=user_id,
        fields=[
            "title",
            "category",
            "priority",
            "status",
            "deadline",
            "estimated_minutes"
        ],
        filters=[
            tasks.c.status.in_(
                ["pending", "in_progress"]
            )
        ],
        order_by=tasks.c.deadline,
        limit=MAX_CONTEXT_ITEMS
    )

    # Active goals

    active_goals = get_user_rows(
        db=db,
        table_name="goals",
        user_id=user_id,
        fields=[
            "title",
            "category",
            "priority",
            "target_date",
            "progress_percentage",
            "status"
        ],
        filters=[
            goals.c.status.in_(
                ["pending", "in_progress"]
            )
        ],
        order_by=goals.c.target_date
    )

    # Recent study sessions

    recent_sessions = get_user_rows(
        db=db,
        table_name="study_sessions",
        user_id=user_id,
        fields=[
            "title",
            "category",
            "session_type",
            "start_time",
            "end_time",
            "break_minutes",
            "focus_rating"
        ],
        filters=[
            sessions.c.status == "completed",
            sessions.c.start_time >= (
                now - timedelta(days=7)
            )
        ],
        order_by=sessions.c.start_time.desc()
    )

    # Study statistics for the last seven days

    duration_statement = (
        select(
            sessions.c.start_time,
            sessions.c.end_time,
            sessions.c.break_minutes,
            sessions.c.focus_rating
        )
        .where(
            sessions.c.user_id == user_id,
            sessions.c.status == "completed",
            sessions.c.start_time >= (
                now - timedelta(days=7)
            ),
            sessions.c.start_time <= now,
            sessions.c.end_time.is_not(None)
        )
    )

    completed_sessions = db.execute(
        duration_statement
    ).mappings().all()

    total_study_minutes = 0
    focus_ratings = []

    for session in completed_sessions:

        duration = (
            session["end_time"]
            - session["start_time"]
        ).total_seconds() / 60

        duration -= session["break_minutes"] or 0

        total_study_minutes += max(0, duration)

        if session["focus_rating"] is not None:
            focus_ratings.append(
                session["focus_rating"]
            )

    # Upcoming reminders

    upcoming_reminders = get_user_rows(
        db=db,
        table_name="reminders",
        user_id=user_id,
        fields=[
            "title",
            "reminder_type",
            "reminder_time",
            "priority"
        ],
        filters=[
            reminders.c.status == "pending",
            reminders.c.reminder_time >= now,
            reminders.c.reminder_time <= (
                now + timedelta(days=7)
            )
        ],
        order_by=reminders.c.reminder_time
    )

    # Active study plans

    active_plans = get_user_rows(
        db=db,
        table_name="study_plans",
        user_id=user_id,
        fields=[
            "title",
            "category",
            "start_date",
            "end_date",
            "target_study_minutes",
            "status"
        ],
        filters=[
            plans.c.status.in_(
                ["upcoming", "active"]
            )
        ],
        order_by=plans.c.start_date
    )

    # Productivity preferences

    preferences = get_user_rows(
        db=db,
        table_name="productivity_settings",
        user_id=user_id,
        fields=[
            "daily_study_goal",
            "weekly_study_goal",
            "focus_duration",
            "short_break_duration",
            "long_break_duration",
            "sessions_before_long_break"
        ],
        limit=1
    )

    return {
        "pending_tasks": pending_tasks,
        "active_goals": active_goals,
        "recent_study_sessions": recent_sessions,

        "weekly_study_statistics": {
            "completed_sessions": len(
                completed_sessions
            ),
            "total_study_minutes": round(
                total_study_minutes,
                2
            ),
            "average_daily_minutes": round(
                total_study_minutes / 7,
                2
            ),
            "average_focus_rating": (
                round(
                    sum(focus_ratings)
                    / len(focus_ratings),
                    2
                )
                if focus_ratings else None
            )
        },

        "upcoming_reminders": upcoming_reminders,
        "active_study_plans": active_plans,
        "preferences": (
            preferences[0] if preferences else {}
        )
    }


# ==========================================
# CAREER CONTEXT
# ==========================================

def build_career_context(
    db: Session,
    user_id: int
):

    career_goals = get_table("career_goals")
    projects = get_table("projects")
    roadmaps = get_table("roadmaps")

    dashboard = (
        career_analytics_service.get_career_dashboard(
            db=db,
            user_id=user_id
        )
    )

    skill_gap = (
        career_analytics_service.get_skill_gap_analysis(
            db=db,
            user_id=user_id
        )
    )

    active_goals = get_user_rows(
        db=db,
        table_name="career_goals",
        user_id=user_id,
        fields=[
            "title",
            "target_role",
            "target_company",
            "employment_type",
            "target_date",
            "priority",
            "status"
        ],
        filters=[
            career_goals.c.status.in_(
                ["pending", "in_progress"]
            )
        ],
        order_by=career_goals.c.target_date
    )

    active_projects = get_user_rows(
        db=db,
        table_name="projects",
        user_id=user_id,
        fields=[
            "title",
            "project_type",
            "technology_stack",
            "progress_percentage",
            "target_date",
            "status"
        ],
        filters=[
            projects.c.status.in_(
                ["planned", "in_progress", "on_hold"]
            )
        ],
        order_by=projects.c.target_date
    )

    active_roadmaps = get_user_rows(
        db=db,
        table_name="roadmaps",
        user_id=user_id,
        fields=[
            "title",
            "difficulty_level",
            "start_date",
            "target_date",
            "status"
        ],
        filters=[
            roadmaps.c.status.in_(
                ["pending", "in_progress"]
            )
        ],
        order_by=roadmaps.c.target_date
    )

    return {

        "career_goals": active_goals,

        "active_projects": active_projects,

        "active_roadmaps": active_roadmaps,

        "skill_statistics": (
            dashboard.skills.model_dump(mode="json")
        ),

        "project_statistics": (
            dashboard.projects.model_dump(mode="json")
        ),

        "roadmap_statistics": (
            dashboard.roadmaps.model_dump(mode="json")
        ),

        "career_readiness": (
            dashboard.readiness.model_dump(mode="json")
        ),

        "skill_gaps": [
            item.model_dump(mode="json")
            for item in skill_gap.gaps[:MAX_CONTEXT_ITEMS]
        ],

        "upcoming_deadlines": [
            item.model_dump(mode="json")
            for item in dashboard.upcoming_deadlines[
                :MAX_CONTEXT_ITEMS
            ]
        ],

        "overdue_deadlines": [
            item.model_dump(mode="json")
            for item in dashboard.overdue_deadlines[
                :MAX_CONTEXT_ITEMS
            ]
        ]
    }


# ==========================================
# CONTEXT DOMAIN SELECTION
# ==========================================

def get_context_domains(conversation_type):

    domain_mapping = {

        "general": {
            "academic",
            "productivity",
            "career"
        },

        "academic": {
            "academic"
        },

        "career": {
            "career"
        },

        "productivity": {
            "productivity"
        },

        "coding": {
            "career"
        },

        "study_planning": {
            "academic",
            "productivity",
            "career"
        }
    }

    return domain_mapping.get(
        conversation_type,
        set()
    )


# ==========================================
# UNIFIED STUDENT CONTEXT
# ==========================================

def build_student_context(
    db: Session,
    user_id: int,
    conversation_type="general",
    domains=None
):

    selected_domains = (
        get_context_domains(conversation_type)
        if domains is None
        else set(domains)
    )

    if not selected_domains.issubset(
        CONTEXT_DOMAINS
    ):
        raise ValueError("Invalid context domain")

    context = {

        "generated_at": utc_now().isoformat(),

        "conversation_type": conversation_type,

        "included_domains": sorted(
            selected_domains
        ),

        "student_profile": build_profile_context(
            db,
            user_id
        )
    }

    if "academic" in selected_domains:

        context["academic"] = (
            build_academic_context(
                db,
                user_id
            )
        )

    if "productivity" in selected_domains:

        context["productivity"] = (
            build_productivity_context(
                db,
                user_id
            )
        )

    if "career" in selected_domains:

        context["career"] = (
            build_career_context(
                db,
                user_id
            )
        )

    return serialize_value(context)
