from datetime import date, datetime, timedelta, timezone
from decimal import Decimal
from collections import Counter, defaultdict

from sqlalchemy.orm import Session

from app.repositories import career_repository as repo

from app.schemas.career_analytics import (
    CareerGoalStatistics,
    SkillCategoryStatistics,
    StudentSkillStatistics,
    RoadmapStatistics,
    ProjectStatistics,
    ResourceStatistics,
    CareerDeadline,
    SkillGapItem,
    SkillGapResponse,
    CareerReadinessComponent,
    CareerReadinessResponse,
    CareerDashboardResponse
)

# ==========================================
# ANALYTICS HELPERS
# ==========================================

def utc_now():

    return datetime.now(timezone.utc).replace(
        tzinfo=None
    )


def calculate_percentage(numerator, denominator):

    if denominator == 0:
        return 0.0

    return round(
        float(numerator) / float(denominator) * 100,
        2
    )


def calculate_average(values):

    values = list(values)

    if not values:
        return 0.0

    return round(
        float(sum(values)) / len(values),
        2
    )


def count_by_status(items):

    return Counter(
        item.status
        for item in items
    )


def is_overdue(target_date, today):

    return (
        target_date is not None
        and target_date < today
    )


def is_upcoming(target_date, today, days=30):

    if target_date is None:
        return False

    return (
        today <= target_date
        <= today + timedelta(days=days)
    )

# ==========================================
# CALCULATE CAREER GOAL STATISTICS
# ==========================================

def calculate_career_goal_statistics(
    goals,
    today=None
):

    today = today or date.today()

    status_counts = count_by_status(goals)

    total_goals = len(goals)

    achieved_goals = status_counts["achieved"]

    cancelled_goals = status_counts["cancelled"]

    eligible_goals = total_goals - cancelled_goals

    active_goals = [
        goal
        for goal in goals
        if goal.status in (
            "pending",
            "in_progress"
        )
    ]

    overdue_goals = sum(
        1
        for goal in active_goals
        if is_overdue(
            goal.target_date,
            today
        )
    )

    upcoming_goals = sum(
        1
        for goal in active_goals
        if is_upcoming(
            goal.target_date,
            today
        )
    )

    internship_goals = sum(
        1
        for goal in goals
        if goal.employment_type == "internship"
    )

    full_time_goals = sum(
        1
        for goal in goals
        if goal.employment_type == "full_time"
    )

    return CareerGoalStatistics(

        total_goals=total_goals,

        pending_goals=status_counts["pending"],

        in_progress_goals=status_counts["in_progress"],

        achieved_goals=achieved_goals,

        cancelled_goals=cancelled_goals,

        overdue_goals=overdue_goals,

        upcoming_goals=upcoming_goals,

        internship_goals=internship_goals,

        full_time_goals=full_time_goals,

        achievement_percentage=calculate_percentage(
            achieved_goals,
            eligible_goals
        )
    )


# ==========================================
# GET CAREER GOAL STATISTICS
# ==========================================

def get_career_goal_statistics(
    db: Session,
    user_id: int
):

    goals = repo.get_career_goals(
        db=db,
        user_id=user_id
    )

    return calculate_career_goal_statistics(
        goals
    )



# ==========================================
# SKILL CATEGORY BREAKDOWN
# ==========================================

def calculate_skill_category_statistics(
    student_skills
):

    grouped_skills = defaultdict(list)

    for student_skill in student_skills:

        category = student_skill.skill.category

        grouped_skills[category].append(
            student_skill
        )

    category_statistics = []

    for category, skills in grouped_skills.items():

        completed_skills = sum(
            1
            for skill in skills
            if skill.status == "completed"
        )

        average_progress = calculate_average(
            skill.progress_percentage
            for skill in skills
        )

        category_statistics.append(

            SkillCategoryStatistics(

                category=category,

                total_skills=len(skills),

                completed_skills=completed_skills,

                average_progress=average_progress
            )
        )

    category_statistics.sort(
        key=lambda item: item.category
    )

    return category_statistics


# ==========================================
# CALCULATE STUDENT SKILL STATISTICS
# ==========================================

def calculate_student_skill_statistics(
    student_skills
):

    total_skills = len(student_skills)

    status_counts = count_by_status(
        student_skills
    )

    proficiency_counts = Counter(
        skill.proficiency_level
        for skill in student_skills
    )

    target_skills = [
        skill
        for skill in student_skills
        if skill.is_target_skill
    ]

    completed_target_skills = sum(
        1
        for skill in target_skills
        if skill.status == "completed"
    )

    average_progress = calculate_average(
        skill.progress_percentage
        for skill in student_skills
    )

    confidence_ratings = [
        skill.confidence_rating
        for skill in student_skills
        if skill.confidence_rating is not None
    ]

    average_confidence = (
        calculate_average(confidence_ratings)
        if confidence_ratings
        else None
    )

    category_breakdown = (
        calculate_skill_category_statistics(
            student_skills
        )
    )

    return StudentSkillStatistics(

        total_skills=total_skills,

        not_started_skills=status_counts[
            "not_started"
        ],

        learning_skills=status_counts[
            "learning"
        ],

        completed_skills=status_counts[
            "completed"
        ],

        needs_revision_skills=status_counts[
            "needs_revision"
        ],

        beginner_skills=proficiency_counts[
            "beginner"
        ],

        intermediate_skills=proficiency_counts[
            "intermediate"
        ],

        advanced_skills=proficiency_counts[
            "advanced"
        ],

        expert_skills=proficiency_counts[
            "expert"
        ],

        target_skills=len(target_skills),

        completed_target_skills=completed_target_skills,

        average_progress=average_progress,

        target_skill_completion_percentage=(
            calculate_percentage(
                completed_target_skills,
                len(target_skills)
            )
        ),

        average_confidence=average_confidence,

        category_breakdown=category_breakdown
    )


# ==========================================
# GET STUDENT SKILL STATISTICS
# ==========================================

def get_student_skill_statistics(
    db: Session,
    user_id: int
):

    student_skills = repo.get_student_skills(
        db=db,
        user_id=user_id
    )

    return calculate_student_skill_statistics(
        student_skills
    )

# ==========================================
# CALCULATE ROADMAP STATISTICS
# ==========================================

def calculate_roadmap_statistics(
    roadmaps,
    today=None
):

    today = today or date.today()

    status_counts = count_by_status(roadmaps)

    eligible_roadmaps = [
        roadmap
        for roadmap in roadmaps
        if roadmap.status != "cancelled"
    ]

    all_steps = [
        step
        for roadmap in eligible_roadmaps
        for step in roadmap.steps
    ]

    step_status_counts = count_by_status(
        all_steps
    )

    total_steps = len(all_steps)

    completed_steps = step_status_counts[
        "completed"
    ]

    skipped_steps = step_status_counts[
        "skipped"
    ]

    overdue_steps = sum(
        1
        for step in all_steps
        if step.status in ("pending", "in_progress")
        and is_overdue(step.target_date, today)
    )

    total_estimated_hours = sum(
        (
            step.estimated_hours or Decimal("0")
            for step in all_steps
        ),
        Decimal("0")
    )

    completed_estimated_hours = sum(
        (
            step.estimated_hours or Decimal("0")
            for step in all_steps
            if step.status == "completed"
        ),
        Decimal("0")
    )

    return RoadmapStatistics(

        total_roadmaps=len(roadmaps),

        pending_roadmaps=status_counts["pending"],

        in_progress_roadmaps=status_counts[
            "in_progress"
        ],

        completed_roadmaps=status_counts[
            "completed"
        ],

        cancelled_roadmaps=status_counts[
            "cancelled"
        ],

        total_steps=total_steps,

        pending_steps=step_status_counts["pending"],

        in_progress_steps=step_status_counts[
            "in_progress"
        ],

        completed_steps=completed_steps,

        skipped_steps=skipped_steps,

        overdue_steps=overdue_steps,

        completion_percentage=calculate_percentage(
            completed_steps,
            total_steps
        ),

        resolved_percentage=calculate_percentage(
            completed_steps + skipped_steps,
            total_steps
        ),

        total_estimated_hours=total_estimated_hours,

        completed_estimated_hours=(
            completed_estimated_hours
        )
    )


# ==========================================
# GET ROADMAP STATISTICS
# ==========================================

def get_roadmap_statistics(
    db: Session,
    user_id: int
):

    roadmaps = repo.get_roadmaps(
        db=db,
        user_id=user_id
    )

    return calculate_roadmap_statistics(
        roadmaps
    )


# ==========================================
# CALCULATE PROJECT STATISTICS
# ==========================================

def calculate_project_statistics(
    projects,
    today=None
):

    today = today or date.today()

    status_counts = count_by_status(
        projects
    )

    eligible_projects = [
        project
        for project in projects
        if project.status != "cancelled"
    ]

    portfolio_projects = [
        project
        for project in eligible_projects
        if project.is_portfolio_project
    ]

    completed_portfolio_projects = sum(
        1
        for project in portfolio_projects
        if project.status == "completed"
    )

    overdue_projects = sum(
        1
        for project in eligible_projects
        if project.status in (
            "planned",
            "in_progress",
            "on_hold"
        )
        and is_overdue(
            project.target_date,
            today
        )
    )

    projects_with_github = sum(
        1
        for project in eligible_projects
        if project.github_url
    )

    deployed_projects = sum(
        1
        for project in eligible_projects
        if project.deployment_url
    )

    documented_projects = sum(
        1
        for project in eligible_projects
        if project.documentation_url
    )

    average_progress = calculate_average(
        project.progress_percentage
        for project in eligible_projects
    )

    return ProjectStatistics(

        total_projects=len(projects),

        planned_projects=status_counts[
            "planned"
        ],

        in_progress_projects=status_counts[
            "in_progress"
        ],

        completed_projects=status_counts[
            "completed"
        ],

        on_hold_projects=status_counts[
            "on_hold"
        ],

        cancelled_projects=status_counts[
            "cancelled"
        ],

        overdue_projects=overdue_projects,

        portfolio_projects=len(
            portfolio_projects
        ),

        completed_portfolio_projects=(
            completed_portfolio_projects
        ),

        projects_with_github=projects_with_github,

        deployed_projects=deployed_projects,

        documented_projects=documented_projects,

        average_progress=average_progress,

        completion_percentage=calculate_percentage(
            status_counts["completed"],
            len(eligible_projects)
        )
    )


# ==========================================
# GET PROJECT STATISTICS
# ==========================================

def get_project_statistics(
    db: Session,
    user_id: int
):

    projects = repo.get_projects(
        db=db,
        user_id=user_id
    )

    return calculate_project_statistics(
        projects
    )

# ==========================================
# CALCULATE RESOURCE STATISTICS
# ==========================================

def calculate_resource_statistics(
    resources
):

    total_resources = len(resources)

    status_counts = count_by_status(
        resources
    )

    completed_resources = status_counts[
        "completed"
    ]

    bookmarked_resources = sum(
        1
        for resource in resources
        if resource.is_bookmarked
    )

    free_resources = sum(
        1
        for resource in resources
        if resource.is_free
    )

    paid_resources = (
        total_resources - free_resources
    )

    average_progress = calculate_average(
        resource.progress_percentage
        for resource in resources
    )

    total_estimated_hours = sum(
        (
            resource.estimated_hours
            or Decimal("0")
            for resource in resources
        ),
        Decimal("0")
    )

    completed_estimated_hours = sum(
        (
            resource.estimated_hours
            or Decimal("0")
            for resource in resources
            if resource.status == "completed"
        ),
        Decimal("0")
    )

    return ResourceStatistics(

        total_resources=total_resources,

        not_started_resources=status_counts[
            "not_started"
        ],

        in_progress_resources=status_counts[
            "in_progress"
        ],

        completed_resources=completed_resources,

        bookmarked_resources=bookmarked_resources,

        free_resources=free_resources,

        paid_resources=paid_resources,

        average_progress=average_progress,

        completion_percentage=calculate_percentage(
            completed_resources,
            total_resources
        ),

        total_estimated_hours=total_estimated_hours,

        completed_estimated_hours=(
            completed_estimated_hours
        )
    )


# ==========================================
# GET RESOURCE STATISTICS
# ==========================================

def get_resource_statistics(
    db: Session,
    user_id: int
):

    resources = repo.get_resources(
        db=db,
        user_id=user_id
    )

    return calculate_resource_statistics(
        resources
    )
# ==========================================
# BUILD CAREER DEADLINE
# ==========================================

def build_career_deadline(
    entity_id,
    entity_type,
    title,
    deadline,
    status,
    today,
    priority=None
):

    days_remaining = (
        deadline - today
    ).days

    return CareerDeadline(

        entity_id=entity_id,

        entity_type=entity_type,

        title=title,

        deadline=deadline,

        priority=priority,

        status=status,

        days_remaining=days_remaining,

        is_overdue=days_remaining < 0
    )# ==========================================
# CAREER GOAL DEADLINES
# ==========================================

def collect_career_goal_deadlines(
    goals,
    today
):

    deadlines = []

    for goal in goals:

        if goal.status not in (
            "pending",
            "in_progress"
        ):
            continue

        if goal.target_date is None:
            continue

        deadlines.append(

            build_career_deadline(

                entity_id=goal.career_goal_id,

                entity_type="career_goal",

                title=goal.title,

                deadline=goal.target_date,

                status=goal.status,

                today=today,

                priority=goal.priority
            )
        )

    return deadlines
# ==========================================
# ROADMAP DEADLINES
# ==========================================

def collect_roadmap_deadlines(
    roadmaps,
    today
):

    deadlines = []

    for roadmap in roadmaps:

        if roadmap.status not in (
            "pending",
            "in_progress"
        ):
            continue

        if roadmap.target_date is not None:

            deadlines.append(

                build_career_deadline(

                    entity_id=roadmap.roadmap_id,

                    entity_type="roadmap",

                    title=roadmap.title,

                    deadline=roadmap.target_date,

                    status=roadmap.status,

                    today=today
                )
            )

        for step in roadmap.steps:

            if step.status not in (
                "pending",
                "in_progress"
            ):
                continue

            if step.target_date is None:
                continue

            deadlines.append(

                build_career_deadline(

                    entity_id=step.step_id,

                    entity_type="roadmap_step",

                    title=step.title,

                    deadline=step.target_date,

                    status=step.status,

                    today=today,

                    priority=step.priority
                )
            )

    return deadlines
# ==========================================
# PROJECT DEADLINES
# ==========================================

def collect_project_deadlines(
    projects,
    today
):

    deadlines = []

    for project in projects:

        if project.status not in (
            "planned",
            "in_progress",
            "on_hold"
        ):
            continue

        if project.target_date is None:
            continue

        deadlines.append(

            build_career_deadline(

                entity_id=project.project_id,

                entity_type="project",

                title=project.title,

                deadline=project.target_date,

                status=project.status,

                today=today
            )
        )

    return deadlines
# ==========================================
# CALCULATE CAREER DEADLINES
# ==========================================

def calculate_career_deadlines(
    goals,
    roadmaps,
    projects,
    today=None
):

    today = today or date.today()

    deadlines = []

    deadlines.extend(
        collect_career_goal_deadlines(
            goals,
            today
        )
    )

    deadlines.extend(
        collect_roadmap_deadlines(
            roadmaps,
            today
        )
    )

    deadlines.extend(
        collect_project_deadlines(
            projects,
            today
        )
    )

    priority_order = {
        "high": 0,
        "medium": 1,
        "low": 2,
        None: 3
    }

    deadlines.sort(

        key=lambda item: (

            item.deadline,

            priority_order.get(
                item.priority,
                3
            ),

            item.entity_type,

            item.entity_id
        )
    )

    return deadlines
# ==========================================
# CLASSIFY CAREER DEADLINES
# ==========================================

def classify_career_deadlines(
    deadlines,
    upcoming_days=30
):

    upcoming_deadlines = [

        deadline

        for deadline in deadlines

        if 0 <= deadline.days_remaining <= upcoming_days
    ]

    overdue_deadlines = [

        deadline

        for deadline in deadlines

        if deadline.is_overdue
    ]

    return {

        "upcoming_deadlines": upcoming_deadlines,

        "overdue_deadlines": overdue_deadlines
    }# ==========================================
# GET CAREER DEADLINES
# ==========================================

def get_career_deadlines(
    db: Session,
    user_id: int,
    upcoming_days: int = 30
):

    goals = repo.get_career_goals(
        db=db,
        user_id=user_id
    )

    roadmaps = repo.get_roadmaps(
        db=db,
        user_id=user_id
    )

    projects = repo.get_projects(
        db=db,
        user_id=user_id
    )

    deadlines = calculate_career_deadlines(

        goals=goals,

        roadmaps=roadmaps,

        projects=projects
    )

    return classify_career_deadlines(

        deadlines=deadlines,

        upcoming_days=upcoming_days
    )
# ==========================================
# CALCULATE SKILL GAP
# ==========================================

def calculate_skill_gap(
    current_progress,
    target_progress=100
):

    return round(
        max(
            0.0,
            float(target_progress)
            - float(current_progress)
        ),
        2
    )# ==========================================
# DAYS SINCE LAST PRACTICE
# ==========================================

def calculate_days_since_practice(
    last_practiced_at,
    now=None
):

    if last_practiced_at is None:
        return None

    now = now or utc_now()

    if now.tzinfo is not None:
        now = now.astimezone(
            timezone.utc
        ).replace(tzinfo=None)

    if last_practiced_at.tzinfo is not None:

        last_practiced_at = (
            last_practiced_at
            .astimezone(timezone.utc)
            .replace(tzinfo=None)
        )

    return max(
        0,
        (now - last_practiced_at).days
    )
# ==========================================
# CALCULATE SKILL GAP PRIORITY
# ==========================================

def calculate_skill_gap_priority(
    gap_percentage,
    skill_status,
    confidence_rating=None,
    days_since_practice=None
):

    if gap_percentage >= 75:
        return "critical"

    if (
        gap_percentage >= 50
        or skill_status == "needs_revision"
        or (
            confidence_rating is not None
            and confidence_rating <= 2
        )
        or (
            days_since_practice is not None
            and days_since_practice >= 30
        )
    ):
        return "high"

    if (
        gap_percentage >= 25
        or confidence_rating == 3
        or (
            days_since_practice is not None
            and days_since_practice >= 14
        )
    ):
        return "medium"

    return "low"

# ==========================================
# GENERATE SKILL RECOMMENDATION
# ==========================================

def generate_skill_recommendation(
    student_skill,
    gap_percentage,
    days_since_practice=None
):

    skill_name = student_skill.skill.skill_name

    progress = float(
        student_skill.progress_percentage
    )

    recommendations = []

    if student_skill.status == "needs_revision":

        recommendations.append(
            f"Revise important concepts of {skill_name} "
            "and solve practice exercises."
        )

    elif progress == 0:

        recommendations.append(
            f"Start learning {skill_name} "
            "from fundamental concepts."
        )

    elif progress < 25:

        recommendations.append(
            f"Strengthen your fundamentals in {skill_name} "
            "through structured learning."
        )

    elif progress < 50:

        recommendations.append(
            f"Build consistency in {skill_name} "
            "through regular practice and exercises."
        )

    elif progress < 75:

        recommendations.append(
            f"Explore intermediate concepts of {skill_name} "
            "and apply them in practical tasks."
        )

    elif progress < 100:

        recommendations.append(
            f"Complete the remaining topics in {skill_name} "
            "and assess your understanding."
        )

    else:

        recommendations.append(
            f"Maintain your knowledge of {skill_name} "
            "through periodic revision."
        )

    if (
        student_skill.confidence_rating is not None
        and student_skill.confidence_rating <= 2
    ):

        recommendations.append(
            "Improve confidence through hands-on "
            "practice and self-assessment."
        )

    if days_since_practice is None:

        recommendations.append(
            "Record your next practice session."
        )

    elif days_since_practice >= 30:

        recommendations.append(
            "Schedule a revision session because this "
            "skill has not been practiced for 30 days or more."
        )

    elif days_since_practice >= 14:

        recommendations.append(
            "Schedule a short revision session."
        )

    return " ".join(recommendations)

# ==========================================
# BUILD SKILL GAP ITEM
# ==========================================

def build_skill_gap_item(
    student_skill,
    now=None
):

    now = now or utc_now()

    current_progress = float(
        student_skill.progress_percentage
    )

    target_progress = 100.0

    gap_percentage = calculate_skill_gap(
        current_progress,
        target_progress
    )

    days_since_practice = (
        calculate_days_since_practice(
            student_skill.last_practiced_at,
            now
        )
    )

    priority = calculate_skill_gap_priority(

        gap_percentage=gap_percentage,

        skill_status=student_skill.status,

        confidence_rating=(
            student_skill.confidence_rating
        ),

        days_since_practice=days_since_practice
    )

    recommendation = generate_skill_recommendation(

        student_skill=student_skill,

        gap_percentage=gap_percentage,

        days_since_practice=days_since_practice
    )

    return SkillGapItem(

        student_skill_id=(
            student_skill.student_skill_id
        ),

        skill_id=student_skill.skill_id,

        skill_name=student_skill.skill.skill_name,

        category=student_skill.skill.category,

        proficiency_level=(
            student_skill.proficiency_level
        ),

        status=student_skill.status,

        current_progress=current_progress,

        target_progress=target_progress,

        gap_percentage=gap_percentage,

        confidence_rating=(
            student_skill.confidence_rating
        ),

        priority=priority,

        last_practiced_at=(
            student_skill.last_practiced_at
        ),

        recommendation=recommendation
    )

# ==========================================
# CALCULATE SKILL GAP ANALYSIS
# ==========================================

def calculate_skill_gap_analysis(
    student_skills,
    now=None
):

    now = now or utc_now()

    target_skills = [
        skill
        for skill in student_skills
        if skill.is_target_skill
    ]

    total_target_skills = len(
        target_skills
    )

    completed_target_skills = sum(
        1
        for skill in target_skills
        if skill.status == "completed"
    )

    all_items = [
        build_skill_gap_item(skill, now)
        for skill in target_skills
    ]

    skills_with_gap = sum(
        1
        for item in all_items
        if item.gap_percentage > 0
    )

    skills_needing_revision = sum(
        1
        for skill in target_skills
        if skill.status == "needs_revision"
    )

    critical_gaps = sum(
        1
        for item in all_items
        if item.priority == "critical"
    )

    average_gap_percentage = calculate_average(
        item.gap_percentage
        for item in all_items
    )

    gaps = [

        item

        for item in all_items

        if (
            item.gap_percentage > 0

            or item.status == "needs_revision"

            or item.priority in (
                "critical",
                "high",
                "medium"
            )
        )
    ]

    priority_order = {
        "critical": 0,
        "high": 1,
        "medium": 2,
        "low": 3
    }

    gaps.sort(

        key=lambda item: (

            priority_order[item.priority],

            -item.gap_percentage,

            item.skill_name.lower(),

            item.student_skill_id
        )
    )

    return SkillGapResponse(

        total_target_skills=total_target_skills,

        completed_target_skills=(
            completed_target_skills
        ),

        skills_with_gap=skills_with_gap,

        skills_needing_revision=(
            skills_needing_revision
        ),

        critical_gaps=critical_gaps,

        average_gap_percentage=(
            average_gap_percentage
        ),

        gaps=gaps
    )
# ==========================================
# GET SKILL GAP ANALYSIS
# ==========================================

def get_skill_gap_analysis(
    db: Session,
    user_id: int
):

    student_skills = repo.get_student_skills(

        db=db,

        user_id=user_id,

        is_target_skill=True
    )

    return calculate_skill_gap_analysis(
        student_skills
    )
# ==========================================
# CAREER READINESS CONFIGURATION
# ==========================================

CAREER_READINESS_WEIGHTS = {
    "skills": 35,
    "projects": 25,
    "roadmaps": 20,
    "career_goals": 10,
    "resources": 10
}

MINIMUM_READINESS_COVERAGE = 50

# ==========================================
# TARGET SKILL READINESS
# ==========================================

def calculate_skill_readiness(student_skills):

    target_skills = [
        skill
        for skill in student_skills
        if skill.is_target_skill
    ]

    if not target_skills:
        return 0.0, False

    average_progress = calculate_average(
        skill.progress_percentage
        for skill in target_skills
    )

    completed_skills = sum(
        1
        for skill in target_skills
        if skill.status == "completed"
    )

    completion_percentage = calculate_percentage(
        completed_skills,
        len(target_skills)
    )

    confidence_ratings = [
        skill.confidence_rating
        for skill in target_skills
        if skill.confidence_rating is not None
    ]

    weighted_score = (
        average_progress * 0.70
        + completion_percentage * 0.20
    )

    available_weight = 0.90

    if confidence_ratings:

        confidence_score = (
            calculate_average(confidence_ratings)
            / 5 * 100
        )

        weighted_score += confidence_score * 0.10

        available_weight += 0.10

    score = round(
        weighted_score / available_weight,
        2
    )

    return score, True
# ==========================================
# PROJECT READINESS
# ==========================================

def calculate_project_readiness(projects):

    eligible_projects = [
        project
        for project in projects
        if project.status != "cancelled"
    ]

    if not eligible_projects:
        return 0.0, False

    statistics = calculate_project_statistics(
        projects
    )

    weighted_score = (
        statistics.average_progress * 0.50
        + statistics.completion_percentage * 0.30
    )

    available_weight = 0.80

    if statistics.portfolio_projects > 0:

        portfolio_completion = calculate_percentage(
            statistics.completed_portfolio_projects,
            statistics.portfolio_projects
        )

        weighted_score += portfolio_completion * 0.20

        available_weight += 0.20

    score = round(
        weighted_score / available_weight,
        2
    )

    return score, True
# ==========================================
# ROADMAP READINESS
# ==========================================

def calculate_roadmap_readiness(roadmaps):

    statistics = calculate_roadmap_statistics(
        roadmaps
    )

    if statistics.total_steps == 0:
        return 0.0, False

    return (
        statistics.completion_percentage,
        True
    )
# ==========================================
# CAREER GOAL READINESS
# ==========================================

def calculate_career_goal_readiness(goals):

    statistics = calculate_career_goal_statistics(
        goals
    )

    eligible_goals = (
        statistics.total_goals
        - statistics.cancelled_goals
    )

    if eligible_goals == 0:
        return 0.0, False

    return (
        statistics.achievement_percentage,
        True
    )
# ==========================================
# RESOURCE READINESS
# ==========================================

def calculate_resource_readiness(resources):

    if not resources:
        return 0.0, False

    statistics = calculate_resource_statistics(
        resources
    )

    score = round(

        statistics.average_progress * 0.70

        + statistics.completion_percentage * 0.30,

        2
    )

    return score, True
# ==========================================
# BUILD READINESS COMPONENT
# ==========================================

def build_readiness_component(
    component,
    score,
    has_data
):

    weight = CAREER_READINESS_WEIGHTS[
        component
    ]

    weighted_score = (
        round(score * weight / 100, 4)
        if has_data
        else 0.0
    )

    return CareerReadinessComponent(

        component=component,

        score=score,

        weight=weight,

        weighted_score=weighted_score,

        has_data=has_data
    )
# ==========================================
# DETERMINE READINESS LEVEL
# ==========================================

def determine_readiness_level(score):

    if score is None:
        return "insufficient_data"

    if score >= 80:
        return "strong"

    if score >= 65:
        return "advanced"

    if score >= 50:
        return "intermediate"

    if score >= 30:
        return "developing"

    return "beginner"

# ==========================================
# GENERATE READINESS INSIGHTS
# ==========================================

def generate_readiness_insights(components):

    strengths = []

    improvement_areas = []

    strength_messages = {

        "skills":
            "Strong progress in your target skills.",

        "projects":
            "Strong practical project development.",

        "roadmaps":
            "Consistent completion of learning roadmaps.",

        "career_goals":
            "Strong progress in achieving career goals.",

        "resources":
            "Consistent completion of learning resources."
    }

    improvement_messages = {

        "skills":
            "Focus on completing target skills and "
            "improving practical confidence.",

        "projects":
            "Complete ongoing projects and strengthen "
            "your portfolio.",

        "roadmaps":
            "Follow your learning roadmaps more consistently.",

        "career_goals":
            "Break career goals into smaller actionable milestones.",

        "resources":
            "Complete pending learning resources "
            "and maintain learning consistency."
    }

    missing_data_messages = {

        "skills":
            "Add target skills to track technical preparation.",

        "projects":
            "Add projects to track practical experience.",

        "roadmaps":
            "Create learning roadmaps with actionable steps.",

        "career_goals":
            "Define measurable career goals.",

        "resources":
            "Add learning resources to track learning progress."
    }

    for component in components:

        name = component.component

        if not component.has_data:

            improvement_areas.append(
                missing_data_messages[name]
            )

            continue

        if component.score >= 75:

            strengths.append(
                strength_messages[name]
            )

        elif component.score < 60:

            improvement_areas.append(
                improvement_messages[name]
            )

    return strengths, improvement_areas

# ==========================================
# CALCULATE CAREER READINESS
# ==========================================

def calculate_career_readiness(
    student_skills,
    projects,
    roadmaps,
    goals,
    resources
):

    skill_score, skill_has_data = (
        calculate_skill_readiness(student_skills)
    )

    project_score, project_has_data = (
        calculate_project_readiness(projects)
    )

    roadmap_score, roadmap_has_data = (
        calculate_roadmap_readiness(roadmaps)
    )

    goal_score, goal_has_data = (
        calculate_career_goal_readiness(goals)
    )

    resource_score, resource_has_data = (
        calculate_resource_readiness(resources)
    )

    components = [

        build_readiness_component(
            "skills",
            skill_score,
            skill_has_data
        ),

        build_readiness_component(
            "projects",
            project_score,
            project_has_data
        ),

        build_readiness_component(
            "roadmaps",
            roadmap_score,
            roadmap_has_data
        ),

        build_readiness_component(
            "career_goals",
            goal_score,
            goal_has_data
        ),

        build_readiness_component(
            "resources",
            resource_score,
            resource_has_data
        )
    ]

    available_weight = sum(
        component.weight
        for component in components
        if component.has_data
    )

    total_weighted_score = sum(
        component.weighted_score
        for component in components
        if component.has_data
    )

    total_weight = sum(
        CAREER_READINESS_WEIGHTS.values()
    )

    data_coverage_percentage = calculate_percentage(
        available_weight,
        total_weight
    )

    if (
        data_coverage_percentage
        < MINIMUM_READINESS_COVERAGE
    ):

        readiness_score = None

    else:

        readiness_score = round(
            total_weighted_score
            / available_weight * 100,
            2
        )

    readiness_level = determine_readiness_level(
        readiness_score
    )

    strengths, improvement_areas = (
        generate_readiness_insights(components)
    )

    return CareerReadinessResponse(

        readiness_score=readiness_score,

        data_coverage_percentage=(
            data_coverage_percentage
        ),

        readiness_level=readiness_level,

        components=components,

        strengths=strengths,

        improvement_areas=improvement_areas,

        calculated_at=utc_now()
    )
# ==========================================
# GET CAREER READINESS
# ==========================================

def get_career_readiness(
    db: Session,
    user_id: int
):

    student_skills = repo.get_student_skills(
        db=db,
        user_id=user_id,
        is_target_skill=True
    )

    projects = repo.get_projects(
        db=db,
        user_id=user_id
    )

    roadmaps = repo.get_roadmaps(
        db=db,
        user_id=user_id
    )

    goals = repo.get_career_goals(
        db=db,
        user_id=user_id
    )

    resources = repo.get_resources(
        db=db,
        user_id=user_id
    )

    return calculate_career_readiness(

        student_skills=student_skills,

        projects=projects,

        roadmaps=roadmaps,

        goals=goals,

        resources=resources
    )



# ==========================================
# GET CAREER DASHBOARD
# ==========================================

def get_career_dashboard(
    db: Session,
    user_id: int,
    upcoming_days: int = 30
):

    today = date.today()

    # Fetch database records once

    goals = repo.get_career_goals(
        db=db,
        user_id=user_id
    )

    student_skills = repo.get_student_skills(
        db=db,
        user_id=user_id
    )

    roadmaps = repo.get_roadmaps(
        db=db,
        user_id=user_id
    )

    projects = repo.get_projects(
        db=db,
        user_id=user_id
    )

    resources = repo.get_resources(
        db=db,
        user_id=user_id
    )

    # Calculate statistics

    goal_statistics = (
        calculate_career_goal_statistics(
            goals,
            today
        )
    )

    skill_statistics = (
        calculate_student_skill_statistics(
            student_skills
        )
    )

    roadmap_statistics = (
        calculate_roadmap_statistics(
            roadmaps,
            today
        )
    )

    project_statistics = (
        calculate_project_statistics(
            projects,
            today
        )
    )

    resource_statistics = (
        calculate_resource_statistics(
            resources
        )
    )

    # Calculate readiness

    readiness = calculate_career_readiness(

        student_skills=student_skills,

        projects=projects,

        roadmaps=roadmaps,

        goals=goals,

        resources=resources
    )

    # Calculate deadlines

    deadlines = calculate_career_deadlines(

        goals=goals,

        roadmaps=roadmaps,

        projects=projects,

        today=today
    )

    classified_deadlines = (
        classify_career_deadlines(
            deadlines,
            upcoming_days
        )
    )

    # Build dashboard response

    return CareerDashboardResponse(

        user_id=user_id,

        career_goals=goal_statistics,

        skills=skill_statistics,

        roadmaps=roadmap_statistics,

        projects=project_statistics,

        resources=resource_statistics,

        readiness=readiness,

        upcoming_deadlines=(
            classified_deadlines[
                "upcoming_deadlines"
            ]
        ),

        overdue_deadlines=(
            classified_deadlines[
                "overdue_deadlines"
            ]
        ),

        generated_at=utc_now()
    )