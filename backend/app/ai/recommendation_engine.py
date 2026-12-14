
from datetime import datetime, date, timedelta, timezone
from decimal import Decimal

from app.schemas.ai_recommendation import (
    AIRecommendationCreate
)


PRIORITY_ORDER = {
    "critical": 0,
    "high": 1,
    "medium": 2,
    "low": 3
}


def utc_now():

    return datetime.now(timezone.utc).replace(
        tzinfo=None
    )


# ==========================================
# RECOMMENDATION BUILDER
# ==========================================

def build_recommendation(
    title,
    description,
    recommendation_type,
    priority="medium",
    context_data=None,
    expiry_days=7
):

    return AIRecommendationCreate(

        title=title[:255],

        description=description,

        recommendation_type=recommendation_type,

        priority=priority,

        confidence_score=None,

        context_data=context_data,

        expires_at=(
            utc_now() + timedelta(days=expiry_days)
        )
    )


# ==========================================
# ATTENDANCE RECOMMENDATIONS
# ==========================================

def generate_attendance_recommendations(academic):

    recommendations = []

    for item in academic.get(
        "attendance_summary", []
    ):

        percentage = item.get(
            "attendance_percentage"
        )

        if percentage is None or percentage >= 75:
            continue

        subject = item["subject_name"]

        priority = (
            "critical"
            if percentage < 60
            else "high"
        )

        recommendations.append(

            build_recommendation(

                title=f"Improve attendance in {subject}",

                description=(
                    f"Your recorded attendance in {subject} "
                    f"is {percentage}%. Attend upcoming "
                    f"lectures regularly and verify your "
                    f"college attendance requirements."
                ),

                recommendation_type="attendance",

                priority=priority,

                context_data={
                    "subject": subject,
                    "attendance_percentage": percentage,
                    "rule": "low_attendance"
                }
            )
        )

    return recommendations


# ==========================================
# EXAM RECOMMENDATIONS
# ==========================================

def generate_exam_recommendations(academic):

    recommendations = []

    today = date.today()

    for exam in academic.get(
        "upcoming_exams", []
    ):

        exam_date = date.fromisoformat(
            exam["exam_date"]
        )

        days_remaining = (
            exam_date - today
        ).days

        if not 0 <= days_remaining <= 14:
            continue

        priority = (
            "critical"
            if days_remaining <= 2
            else "high"
            if days_remaining <= 7
            else "medium"
        )

        recommendations.append(

            build_recommendation(

                title=(
                    f"Prepare for {exam['exam_name']} "
                    f"({exam['subject_name']})"
                ),

                description=(
                    f"Your {exam['subject_name']} exam is "
                    f"in {days_remaining} day(s). Review "
                    f"important topics, solve practice "
                    f"questions and schedule revision."
                ),

                recommendation_type="academic",

                priority=priority,

                context_data={
                    "exam_name": exam["exam_name"],
                    "subject": exam["subject_name"],
                    "exam_date": exam["exam_date"],
                    "rule": "upcoming_exam"
                },

                expiry_days=max(
                    1,
                    days_remaining + 1
                )
            )
        )

    return recommendations


# ==========================================
# ACADEMIC PERFORMANCE
# ==========================================

def generate_performance_recommendations(academic):

    recommendations = []

    seen_subjects = set()

    for item in academic.get(
        "recent_exam_performance", []
    ):

        percentage = item.get("percentage")

        subject = item["subject_name"]

        if subject in seen_subjects:
            continue

        seen_subjects.add(subject)

        if percentage is None or percentage >= 60:
            continue

        recommendations.append(

            build_recommendation(

                title=f"Strengthen your understanding of {subject}",

                description=(
                    f"Your recent recorded score in "
                    f"{subject} was {percentage}%. "
                    f"Identify weak topics, revise core "
                    f"concepts and practice additional "
                    f"questions."
                ),

                recommendation_type="academic",

                priority=(
                    "high"
                    if percentage < 40
                    else "medium"
                ),

                context_data={
                    "subject": subject,
                    "percentage": percentage,
                    "rule": "low_exam_score"
                }
            )
        )

    return recommendations


# ==========================================
# PRODUCTIVITY RECOMMENDATIONS
# ==========================================

def generate_productivity_recommendations(
    productivity
):

    recommendations = []

    now = utc_now()

    for task in productivity.get(
        "pending_tasks", []
    ):

        deadline = task.get("deadline")

        if not deadline:
            continue

        deadline = datetime.fromisoformat(deadline)

        if deadline.tzinfo is not None:

            deadline = deadline.astimezone(
                timezone.utc
            ).replace(tzinfo=None)

        if deadline >= now:
            continue

        recommendations.append(

            build_recommendation(

                title=f"Resolve overdue task: {task['title']}",

                description=(
                    "This task has passed its deadline. "
                    "Complete it, reschedule it or cancel "
                    "it if it is no longer relevant."
                ),

                recommendation_type="productivity",

                priority=(
                    "high"
                    if task["priority"] in (
                        "high", "urgent"
                    )
                    else "medium"
                ),

                context_data={
                    "task_title": task["title"],
                    "rule": "overdue_task"
                }
            )
        )

    statistics = productivity.get(
        "weekly_study_statistics", {}
    )

    preferences = productivity.get(
        "preferences", {}
    )

    weekly_minutes = statistics.get(
        "total_study_minutes", 0
    )

    weekly_goal = preferences.get(
        "weekly_study_goal"
    )

    if (
        weekly_goal
        and weekly_minutes < weekly_goal * 0.5
    ):

        recommendations.append(

            build_recommendation(

                title="Review your weekly study routine",

                description=(
                    f"You recorded {weekly_minutes} study "
                    f"minutes in the last seven days against "
                    f"a target of {weekly_goal} minutes. "
                    f"Check whether your sessions are fully "
                    f"recorded and adjust your schedule "
                    f"realistically."
                ),

                recommendation_type="productivity",

                priority="medium",

                context_data={
                    "weekly_minutes": weekly_minutes,
                    "weekly_goal": weekly_goal,
                    "rule": "weekly_study_gap"
                }
            )
        )

    return recommendations


# ==========================================
# SKILL GAP RECOMMENDATIONS
# ==========================================

def generate_skill_gap_recommendations(career):

    recommendations = []

    for skill in career.get("skill_gaps", []):

        gap = skill.get("gap_percentage", 0)

        status = skill.get("status")

        if gap <= 0 and status != "needs_revision":
            continue

        recommendations.append(

            build_recommendation(

                title=(
                    f"Improve your {skill['skill_name']} skills"
                ),

                description=(
                    f"Current progress: "
                    f"{skill['current_progress']}%. "
                    f"{skill['recommendation']}"
                ),

                recommendation_type="skill_gap",

                priority=skill["priority"],

                context_data={
                    "skill_id": skill["skill_id"],
                    "skill_name": skill["skill_name"],
                    "gap_percentage": gap,
                    "rule": "target_skill_gap"
                }
            )
        )

    return recommendations


# ==========================================
# CAREER DEADLINE RECOMMENDATIONS
# ==========================================

def generate_career_recommendations(career):

    recommendations = []

    for item in career.get(
        "overdue_deadlines", []
    ):

        recommendations.append(

            build_recommendation(

                title=f"Review career deadline: {item['title']}",

                description=(
                    f"Your {item['entity_type']} deadline "
                    f"was {item['deadline']}. Review your "
                    f"progress and set an achievable "
                    f"completion plan."
                ),

                recommendation_type="career",

                priority="high",

                context_data={
                    "entity_id": item["entity_id"],
                    "entity_type": item["entity_type"],
                    "rule": "overdue_career_deadline"
                }
            )
        )

    return recommendations


# ==========================================
# STUDY PLAN RECOMMENDATIONS
# ==========================================

def generate_study_plan_recommendations(
    academic,
    productivity
):

    recommendations = []

    upcoming_exams = academic.get(
        "upcoming_exams", []
    )

    active_plans = productivity.get(
        "active_study_plans", []
    )

    if upcoming_exams and not active_plans:

        recommendations.append(

            build_recommendation(

                title="Create an exam preparation study plan",

                description=(
                    "You have upcoming exams but no "
                    "recorded active or upcoming study plan. "
                    "Create a schedule covering important "
                    "subjects, revision and practice."
                ),

                recommendation_type="study_plan",

                priority="high",

                context_data={
                    "upcoming_exam_count": len(
                        upcoming_exams
                    ),
                    "rule": "missing_exam_study_plan"
                }
            )
        )

    return recommendations


# ==========================================
# UNIFIED RECOMMENDATION GENERATOR
# ==========================================

def generate_recommendations(
    student_context,
    recommendation_type=None,
    max_recommendations=5
):

    academic = student_context.get(
        "academic", {}
    )

    productivity = student_context.get(
        "productivity", {}
    )

    career = student_context.get(
        "career", {}
    )

    recommendations = []

    recommendations.extend(
        generate_attendance_recommendations(academic)
    )

    recommendations.extend(
        generate_exam_recommendations(academic)
    )

    recommendations.extend(
        generate_performance_recommendations(academic)
    )

    recommendations.extend(
        generate_productivity_recommendations(
            productivity
        )
    )

    recommendations.extend(
        generate_skill_gap_recommendations(career)
    )

    recommendations.extend(
        generate_career_recommendations(career)
    )

    recommendations.extend(
        generate_study_plan_recommendations(
            academic,
            productivity
        )
    )

    if recommendation_type is not None:

        recommendations = [

            item for item in recommendations

            if item.recommendation_type ==
            recommendation_type
        ]

    recommendations.sort(

        key=lambda item: (
            PRIORITY_ORDER[item.priority],
            item.title.lower()
        )
    )

    unique = []

    seen = set()

    for item in recommendations:

        key = (
            item.recommendation_type,
            item.title.strip().lower()
        )

        if key in seen:
            continue

        seen.add(key)

        unique.append(item)

    return unique[:max_recommendations]
