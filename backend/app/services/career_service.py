from datetime import datetime, timezone

from fastapi import HTTPException, status

from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError, IntegrityError
from app.schemas.roadmap import (
    RoadmapStepCreate,
    RoadmapStepUpdate,
    RoadmapStepStatusUpdate
)
from app.schemas.resource import (
    ResourceCreate,
    ResourceUpdate,
    ResourceProgressUpdate,
    ResourceStatusUpdate,
    ResourceBookmarkUpdate
)
from app.schemas.project import (
    ProjectCreate,
    ProjectUpdate,
    ProjectProgressUpdate,
    ProjectStatusUpdate
)
from app.repositories import career_repository as repo

from app.schemas.career_goal import (
    CareerGoalCreate,
    CareerGoalUpdate,
    CareerGoalStatusUpdate
)
from app.schemas.roadmap import (
    RoadmapCreate,
    RoadmapUpdate,
    RoadmapStatusUpdate
)
from decimal import Decimal

from app.schemas.student_skill import (
    StudentSkillCreate,
    StudentSkillUpdate,
    StudentSkillProgressUpdate,
    StudentSkillStatusUpdate
)
# ==========================================
# COMMON HELPERS
# ==========================================

def utc_now():

    return datetime.now(timezone.utc).replace(
        tzinfo=None
    )


def handle_database_error(
    db: Session,
    exc: SQLAlchemyError
):

    db.rollback()

    if isinstance(exc, IntegrityError):

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Database constraint violation"
        ) from exc

    raise HTTPException(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        detail="Database operation failed"
    ) from exc
# ==========================================
# CAREER GOAL VALIDATION
# ==========================================

def require_career_goal(
    db: Session,
    user_id: int,
    career_goal_id: int
):

    career_goal = repo.get_career_goal_by_id(
        db,
        user_id,
        career_goal_id
    )

    if career_goal is None:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Career goal not found"
        )

    return career_goal
# ==========================================
# CREATE CAREER GOAL
# ==========================================

def create_career_goal(
    db: Session,
    user_id: int,
    data: CareerGoalCreate
):

    payload = data.model_dump()

    payload["status"] = "pending"

    try:

        career_goal = repo.create_career_goal(
            db,
            user_id,
            payload
        )

        db.commit()

        return career_goal

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)

# ==========================================
# GET CAREER GOALS
# ==========================================

def get_career_goals(
    db: Session,
    user_id: int,
    status: str | None = None,
    employment_type: str | None = None,
    priority: str | None = None
):

    return repo.get_career_goals(
        db=db,
        user_id=user_id,
        status=status,
        employment_type=employment_type,
        priority=priority
    )


# ==========================================
# GET SINGLE CAREER GOAL
# ==========================================

def get_career_goal(
    db: Session,
    user_id: int,
    career_goal_id: int
):

    return require_career_goal(
        db,
        user_id,
        career_goal_id
    )
# ==========================================
# UPDATE CAREER GOAL
# ==========================================

def update_career_goal(
    db: Session,
    user_id: int,
    career_goal_id: int,
    data: CareerGoalUpdate
):

    career_goal = require_career_goal(
        db,
        user_id,
        career_goal_id
    )

    payload = data.model_dump(
        exclude_unset=True
    )

    if not payload:

        return career_goal

    try:

        career_goal = repo.update_career_goal(
            db,
            career_goal,
            payload
        )

        db.commit()

        return career_goal

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)
# ==========================================
# DELETE CAREER GOAL
# ==========================================

def delete_career_goal(
    db: Session,
    user_id: int,
    career_goal_id: int
):

    career_goal = require_career_goal(
        db,
        user_id,
        career_goal_id
    )

    try:

        repo.delete_career_goal(
            db,
            career_goal
        )

        db.commit()

        return {
            "message": "Career goal deleted successfully"
        }

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)                

# ==========================================
# CAREER GOAL STATUS TRANSITIONS
# ==========================================

CAREER_GOAL_TRANSITIONS = {
    "pending": {
        "in_progress",
        "achieved",
        "cancelled"
    },
    "in_progress": {
        "pending",
        "achieved",
        "cancelled"
    },
    "achieved": {
        "in_progress"
    },
    "cancelled": {
        "in_progress"
    }
}


def update_career_goal_status(
    db: Session,
    user_id: int,
    career_goal_id: int,
    data: CareerGoalStatusUpdate
):

    career_goal = require_career_goal(
        db,
        user_id,
        career_goal_id
    )

    current_status = career_goal.status
    new_status = data.status

    if current_status == new_status:
        return career_goal

    allowed_statuses = CAREER_GOAL_TRANSITIONS.get(
        current_status,
        set()
    )

    if new_status not in allowed_statuses:

        raise HTTPException(
            status_code=409,
            detail=(
                f"Cannot change career goal status "
                f"from {current_status} to {new_status}"
            )
        )

    payload = {
        "status": new_status,
        "achieved_at": (
            utc_now()
            if new_status == "achieved"
            else None
        )
    }

    try:

        career_goal = repo.update_career_goal(
            db,
            career_goal,
            payload
        )

        db.commit()

        return career_goal

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)        





# ==========================================
# SKILL CATALOGUE SERVICE
# ==========================================

def require_skill(
    db: Session,
    skill_id: int,
    active_only: bool = True
):

    skill = repo.get_skill_by_id(
        db,
        skill_id,
        active_only=active_only
    )

    if skill is None:

        raise HTTPException(
            status_code=404,
            detail="Skill not found"
        )

    return skill


def get_skills(
    db: Session,
    category: str | None = None,
    search: str | None = None
):

    return repo.get_skills(
        db=db,
        category=category,
        search=search,
        active_only=True
    )


def get_skill(
    db: Session,
    skill_id: int
):

    return require_skill(
        db,
        skill_id
    )


# ==========================================
# STUDENT SKILL VALIDATION
# ==========================================

def require_student_skill(
    db: Session,
    user_id: int,
    student_skill_id: int
):

    student_skill = repo.get_student_skill_by_id(
        db,
        user_id,
        student_skill_id
    )

    if student_skill is None:

        raise HTTPException(
            status_code=404,
            detail="Student skill not found"
        )

    return student_skill


def calculate_skill_status(
    progress: Decimal
):

    if progress == 0:
        return "not_started"

    if progress == 100:
        return "completed"

    return "learning"


# ==========================================
# CREATE STUDENT SKILL
# ==========================================

def create_student_skill(
    db: Session,
    user_id: int,
    data: StudentSkillCreate
):

    require_skill(
        db,
        data.skill_id
    )

    existing_skill = repo.get_student_skill_by_skill_id(
        db,
        user_id,
        data.skill_id
    )

    if existing_skill is not None:

        raise HTTPException(
            status_code=409,
            detail="Skill already added to your profile"
        )

    payload = data.model_dump()

    payload["status"] = calculate_skill_status(
        data.progress_percentage
    )

    try:

        student_skill = repo.create_student_skill(
            db,
            user_id,
            payload
        )

        db.commit()

        return student_skill

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)

# ==========================================
# GET STUDENT SKILLS
# ==========================================

def get_student_skills(
    db: Session,
    user_id: int,
    category: str | None = None,
    proficiency_level: str | None = None,
    status: str | None = None,
    is_target_skill: bool | None = None
):

    return repo.get_student_skills(
        db=db,
        user_id=user_id,
        category=category,
        proficiency_level=proficiency_level,
        status=status,
        is_target_skill=is_target_skill
    )


def get_student_skill(
    db: Session,
    user_id: int,
    student_skill_id: int
):

    return require_student_skill(
        db,
        user_id,
        student_skill_id
    )

# ==========================================
# UPDATE STUDENT SKILL
# ==========================================

def update_student_skill(
    db: Session,
    user_id: int,
    student_skill_id: int,
    data: StudentSkillUpdate
):

    student_skill = require_student_skill(
        db,
        user_id,
        student_skill_id
    )

    payload = data.model_dump(
        exclude_unset=True
    )

    if not payload:

        return student_skill

    try:

        student_skill = repo.update_student_skill(
            db,
            student_skill,
            payload
        )

        db.commit()

        return student_skill

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)

# ==========================================
# UPDATE STUDENT SKILL PROGRESS
# ==========================================

def update_student_skill_progress(
    db: Session,
    user_id: int,
    student_skill_id: int,
    data: StudentSkillProgressUpdate
):

    student_skill = require_student_skill(
        db,
        user_id,
        student_skill_id
    )

    payload = {
        "progress_percentage": data.progress_percentage,
        "status": calculate_skill_status(
            data.progress_percentage
        )
    }

    try:

        student_skill = repo.update_student_skill(
            db,
            student_skill,
            payload
        )

        db.commit()

        return student_skill

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)

# ==========================================
# UPDATE STUDENT SKILL STATUS
# ==========================================

def update_student_skill_status(
    db: Session,
    user_id: int,
    student_skill_id: int,
    data: StudentSkillStatusUpdate
):

    student_skill = require_student_skill(
        db,
        user_id,
        student_skill_id
    )

    new_status = data.status

    if student_skill.status == new_status:

        return student_skill

    progress = student_skill.progress_percentage

    if new_status == "not_started":

        progress = Decimal("0")

    elif new_status == "completed":

        progress = Decimal("100")

    elif new_status == "learning":

        if not Decimal("0") < progress < Decimal("100"):

            raise HTTPException(
                status_code=409,
                detail=(
                    "Set progress between 0 and 100 "
                    "before changing status to learning"
                )
            )

    elif new_status == "needs_revision":

        if progress == 0:

            raise HTTPException(
                status_code=409,
                detail="Cannot revise an unstarted skill"
            )

    payload = {
        "status": new_status,
        "progress_percentage": progress
    }

    try:

        student_skill = repo.update_student_skill(
            db,
            student_skill,
            payload
        )

        db.commit()

        return student_skill

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)

# ==========================================
# RECORD STUDENT SKILL PRACTICE
# ==========================================

def record_student_skill_practice(
    db: Session,
    user_id: int,
    student_skill_id: int
):

    student_skill = require_student_skill(
        db,
        user_id,
        student_skill_id
    )

    payload = {
        "last_practiced_at": utc_now()
    }

    try:

        student_skill = repo.update_student_skill(
            db,
            student_skill,
            payload
        )

        db.commit()

        return student_skill

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)

# ==========================================
# DELETE STUDENT SKILL
# ==========================================

def delete_student_skill(
    db: Session,
    user_id: int,
    student_skill_id: int
):

    student_skill = require_student_skill(
        db,
        user_id,
        student_skill_id
    )

    try:

        repo.delete_student_skill(
            db,
            student_skill
        )

        db.commit()

        return {
            "message": "Student skill deleted successfully"
        }

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)

# ==========================================
# ROADMAP VALIDATION
# ==========================================

def require_roadmap(
    db: Session,
    user_id: int,
    roadmap_id: int
):

    roadmap = repo.get_roadmap_by_id(
        db,
        user_id,
        roadmap_id
    )

    if roadmap is None:

        raise HTTPException(
            status_code=404,
            detail="Roadmap not found"
        )

    return roadmap

def validate_roadmap_dates(
    start_date,
    target_date
):

    if (
        target_date is not None
        and target_date < start_date
    ):

        raise HTTPException(
            status_code=422,
            detail="Target date cannot be before start date"
        )


def validate_existing_roadmap_steps(
    roadmap,
    start_date,
    target_date
):

    for step in roadmap.steps:

        for step_date in (
            step.start_date,
            step.target_date
        ):

            if step_date is None:
                continue

            if step_date < start_date:

                raise HTTPException(
                    status_code=409,
                    detail=(
                        f"Step {step.step_number} has a date "
                        "before the roadmap start date"
                    )
                )

            if (
                target_date is not None
                and step_date > target_date
            ):

                raise HTTPException(
                    status_code=409,
                    detail=(
                        f"Step {step.step_number} exceeds "
                        "the roadmap target date"
                    )
                )

# ==========================================
# CREATE ROADMAP
# ==========================================

def create_roadmap(
    db: Session,
    user_id: int,
    data: RoadmapCreate
):

    if data.career_goal_id is not None:

        require_career_goal(
            db,
            user_id,
            data.career_goal_id
        )

    validate_roadmap_dates(
        data.start_date,
        data.target_date
    )

    payload = data.model_dump()

    payload["generated_by"] = "manual"
    payload["status"] = "pending"

    try:

        roadmap = repo.create_roadmap(
            db,
            user_id,
            payload
        )

        db.commit()

        return roadmap

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)

# ==========================================
# GET ROADMAPS
# ==========================================

def get_roadmaps(
    db: Session,
    user_id: int,
    career_goal_id: int | None = None,
    difficulty_level: str | None = None,
    status: str | None = None,
    generated_by: str | None = None
):

    return repo.get_roadmaps(
        db=db,
        user_id=user_id,
        career_goal_id=career_goal_id,
        difficulty_level=difficulty_level,
        status=status,
        generated_by=generated_by
    )


def get_roadmap(
    db: Session,
    user_id: int,
    roadmap_id: int
):

    return require_roadmap(
        db,
        user_id,
        roadmap_id
    )

# ==========================================
# UPDATE ROADMAP
# ==========================================

def update_roadmap(
    db: Session,
    user_id: int,
    roadmap_id: int,
    data: RoadmapUpdate
):

    roadmap = require_roadmap(
        db,
        user_id,
        roadmap_id
    )

    payload = data.model_dump(
        exclude_unset=True
    )

    if not payload:

        return roadmap

    if (
        "career_goal_id" in payload
        and payload["career_goal_id"] is not None
    ):

        require_career_goal(
            db,
            user_id,
            payload["career_goal_id"]
        )

    start_date = payload.get(
        "start_date",
        roadmap.start_date
    )

    target_date = payload.get(
        "target_date",
        roadmap.target_date
    )

    validate_roadmap_dates(
        start_date,
        target_date
    )

    validate_existing_roadmap_steps(
        roadmap,
        start_date,
        target_date
    )

    try:

        roadmap = repo.update_roadmap(
            db,
            roadmap,
            payload
        )

        db.commit()

        return roadmap

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)

# ==========================================
# ROADMAP PROGRESS CALCULATION
# ==========================================

def calculate_roadmap_progress(roadmap):

    steps = roadmap.steps

    total_steps = len(steps)

    pending_steps = sum(
        1 for step in steps
        if step.status == "pending"
    )

    in_progress_steps = sum(
        1 for step in steps
        if step.status == "in_progress"
    )

    completed_steps = sum(
        1 for step in steps
        if step.status == "completed"
    )

    skipped_steps = sum(
        1 for step in steps
        if step.status == "skipped"
    )

    completion_percentage = (
        round(completed_steps / total_steps * 100, 2)
        if total_steps
        else 0.0
    )

    resolved_percentage = (
        round(
            (completed_steps + skipped_steps)
            / total_steps * 100,
            2
        )
        if total_steps
        else 0.0
    )

    total_estimated_hours = sum(
        (
            step.estimated_hours or Decimal("0")
            for step in steps
        ),
        Decimal("0")
    )

    completed_estimated_hours = sum(
        (
            step.estimated_hours or Decimal("0")
            for step in steps
            if step.status == "completed"
        ),
        Decimal("0")
    )

    return {
        "roadmap_id": roadmap.roadmap_id,
        "total_steps": total_steps,
        "pending_steps": pending_steps,
        "in_progress_steps": in_progress_steps,
        "completed_steps": completed_steps,
        "skipped_steps": skipped_steps,
        "completion_percentage": completion_percentage,
        "resolved_percentage": resolved_percentage,
        "total_estimated_hours": total_estimated_hours,
        "completed_estimated_hours": completed_estimated_hours
    }


def get_roadmap_progress(
    db: Session,
    user_id: int,
    roadmap_id: int
):

    roadmap = require_roadmap(
        db,
        user_id,
        roadmap_id
    )

    return calculate_roadmap_progress(roadmap)

# ==========================================
# ROADMAP STATUS TRANSITIONS
# ==========================================

ROADMAP_TRANSITIONS = {

    "pending": {
        "in_progress",
        "cancelled"
    },

    "in_progress": {
        "pending",
        "completed",
        "cancelled"
    },

    "completed": {
        "in_progress"
    },

    "cancelled": {
        "in_progress"
    }
}


def update_roadmap_status(
    db: Session,
    user_id: int,
    roadmap_id: int,
    data: RoadmapStatusUpdate
):

    roadmap = require_roadmap(
        db,
        user_id,
        roadmap_id
    )

    current_status = roadmap.status
    new_status = data.status

    if current_status == new_status:

        return roadmap

    allowed_statuses = ROADMAP_TRANSITIONS.get(
        current_status,
        set()
    )

    if new_status not in allowed_statuses:

        raise HTTPException(
            status_code=409,
            detail=(
                f"Cannot change roadmap status "
                f"from {current_status} to {new_status}"
            )
        )

    progress = calculate_roadmap_progress(
        roadmap
    )

    if new_status == "completed":

        if (
            progress["completed_steps"] == 0
            or progress["pending_steps"] > 0
            or progress["in_progress_steps"] > 0
        ):

            raise HTTPException(
                status_code=409,
                detail=(
                    "Complete at least one step and "
                    "resolve all remaining steps first"
                )
            )

    if new_status == "pending":

        if any(
            step.status != "pending"
            for step in roadmap.steps
        ):

            raise HTTPException(
                status_code=409,
                detail="Roadmap already contains started or resolved steps"
            )

    payload = {
        "status": new_status,
        "completed_at": (
            utc_now()
            if new_status == "completed"
            else None
        )
    }

    try:

        roadmap = repo.update_roadmap(
            db,
            roadmap,
            payload
        )

        db.commit()

        return roadmap

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)

# ==========================================
# DELETE ROADMAP
# ==========================================

def delete_roadmap(
    db: Session,
    user_id: int,
    roadmap_id: int
):

    roadmap = require_roadmap(
        db,
        user_id,
        roadmap_id
    )

    try:

        repo.delete_roadmap(
            db,
            roadmap
        )

        db.commit()

        return {
            "message": "Roadmap deleted successfully"
        }

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)
# ==========================================
# ROADMAP STEP VALIDATION
# ==========================================

def require_roadmap_step(
    db: Session,
    user_id: int,
    step_id: int
):

    step = repo.get_roadmap_step_by_id(
        db,
        user_id,
        step_id
    )

    if step is None:

        raise HTTPException(
            status_code=404,
            detail="Roadmap step not found"
        )

    return step


def ensure_roadmap_editable(roadmap):

    if roadmap.status in {
        "cancelled",
        "completed"
    }:

        raise HTTPException(
            status_code=409,
            detail="Reopen the roadmap before modifying its steps"
        )


def validate_roadmap_step_dates(
    roadmap,
    start_date,
    target_date
):

    if (
        start_date is not None
        and target_date is not None
        and target_date < start_date
    ):

        raise HTTPException(
            status_code=422,
            detail="Step target date cannot be before start date"
        )

    for step_date in (start_date, target_date):

        if step_date is None:
            continue

        if step_date < roadmap.start_date:

            raise HTTPException(
                status_code=422,
                detail="Step date cannot be before roadmap start date"
            )

        if (
            roadmap.target_date is not None
            and step_date > roadmap.target_date
        ):

            raise HTTPException(
                status_code=422,
                detail="Step date cannot exceed roadmap target date"
            )



# ==========================================
# SYNCHRONIZE PARENT ROADMAP STATUS
# ==========================================

def synchronize_roadmap_status(
    db: Session,
    roadmap
):

    if roadmap.status == "cancelled":
        return roadmap

    db.flush()

    db.expire(
        roadmap,
        ["steps"]
    )

    progress = calculate_roadmap_progress(
        roadmap
    )

    total = progress["total_steps"]
    completed = progress["completed_steps"]
    skipped = progress["skipped_steps"]
    pending = progress["pending_steps"]

    if total == 0:

        new_status = "pending"

    elif (
        completed > 0
        and completed + skipped == total
    ):

        new_status = "completed"

    elif pending == total:

        new_status = "pending"

    else:

        new_status = "in_progress"

    completed_at = None

    if new_status == "completed":

        completed_at = (
            roadmap.completed_at
            or utc_now()
        )

    return repo.update_roadmap(
        db,
        roadmap,
        {
            "status": new_status,
            "completed_at": completed_at
        }
    )

# ==========================================
# CREATE ROADMAP STEP
# ==========================================

def create_roadmap_step(
    db: Session,
    user_id: int,
    roadmap_id: int,
    data: RoadmapStepCreate
):

    roadmap = require_roadmap(
        db,
        user_id,
        roadmap_id
    )

    ensure_roadmap_editable(roadmap)

    if data.skill_id is not None:

        require_skill(
            db,
            data.skill_id
        )

    existing_step = repo.get_roadmap_step_by_number(
        db,
        user_id,
        roadmap_id,
        data.step_number
    )

    if existing_step is not None:

        raise HTTPException(
            status_code=409,
            detail="Step number already exists in this roadmap"
        )

    validate_roadmap_step_dates(
        roadmap,
        data.start_date,
        data.target_date
    )

    payload = data.model_dump()

    payload["status"] = "pending"

    try:

        step = repo.create_roadmap_step(
            db,
            roadmap_id,
            payload
        )

        synchronize_roadmap_status(
            db,
            roadmap
        )

        db.commit()

        return step

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)

# ==========================================
# GET ROADMAP STEPS
# ==========================================

def get_roadmap_steps(
    db: Session,
    user_id: int,
    roadmap_id: int,
    status: str | None = None
):

    require_roadmap(
        db,
        user_id,
        roadmap_id
    )

    return repo.get_roadmap_steps(
        db=db,
        user_id=user_id,
        roadmap_id=roadmap_id,
        status=status
    )


def get_roadmap_step(
    db: Session,
    user_id: int,
    step_id: int
):

    return require_roadmap_step(
        db,
        user_id,
        step_id
    )
# ==========================================
# UPDATE ROADMAP STEP
# ==========================================

def update_roadmap_step(
    db: Session,
    user_id: int,
    step_id: int,
    data: RoadmapStepUpdate
):

    step = require_roadmap_step(
        db,
        user_id,
        step_id
    )

    roadmap = step.roadmap

    ensure_roadmap_editable(roadmap)

    payload = data.model_dump(
        exclude_unset=True
    )

    if not payload:
        return step

    if (
        "skill_id" in payload
        and payload["skill_id"] is not None
    ):

        require_skill(
            db,
            payload["skill_id"]
        )

    if "step_number" in payload:

        existing_step = repo.get_roadmap_step_by_number(
            db,
            user_id,
            roadmap.roadmap_id,
            payload["step_number"]
        )

        if (
            existing_step is not None
            and existing_step.step_id != step_id
        ):

            raise HTTPException(
                status_code=409,
                detail="Step number already exists"
            )

    start_date = payload.get(
        "start_date",
        step.start_date
    )

    target_date = payload.get(
        "target_date",
        step.target_date
    )

    validate_roadmap_step_dates(
        roadmap,
        start_date,
        target_date
    )

    try:

        step = repo.update_roadmap_step(
            db,
            step,
            payload
        )

        db.commit()

        return step

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)                


# ==========================================
# ROADMAP STEP STATUS TRANSITIONS
# ==========================================

ROADMAP_STEP_TRANSITIONS = {

    "pending": {
        "in_progress",
        "completed",
        "skipped"
    },

    "in_progress": {
        "pending",
        "completed",
        "skipped"
    },

    "completed": {
        "in_progress",
        "pending"
    },

    "skipped": {
        "pending",
        "in_progress"
    }
}


def update_roadmap_step_status(
    db: Session,
    user_id: int,
    step_id: int,
    data: RoadmapStepStatusUpdate
):

    step = require_roadmap_step(
        db,
        user_id,
        step_id
    )

    roadmap = step.roadmap

    current_status = step.status
    new_status = data.status

    if current_status == new_status:
        return step

    ensure_roadmap_editable(roadmap)

    allowed_statuses = ROADMAP_STEP_TRANSITIONS.get(
        current_status,
        set()
    )

    if new_status not in allowed_statuses:

        raise HTTPException(
            status_code=409,
            detail=(
                f"Cannot change step status "
                f"from {current_status} to {new_status}"
            )
        )

    payload = {

        "status": new_status,

        "completed_at": (
            utc_now()
            if new_status == "completed"
            else None
        )
    }

    try:

        step = repo.update_roadmap_step(
            db,
            step,
            payload
        )

        synchronize_roadmap_status(
            db,
            roadmap
        )

        db.commit()

        return step

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)
# ==========================================
# DELETE ROADMAP STEP
# ==========================================

def delete_roadmap_step(
    db: Session,
    user_id: int,
    step_id: int
):

    step = require_roadmap_step(
        db,
        user_id,
        step_id
    )

    roadmap = step.roadmap

    ensure_roadmap_editable(roadmap)

    try:

        repo.delete_roadmap_step(
            db,
            step
        )

        synchronize_roadmap_status(
            db,
            roadmap
        )

        db.commit()

        return {
            "message": "Roadmap step deleted successfully"
        }

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)                



# ==========================================
# PROJECT VALIDATION
# ==========================================

def require_project(
    db: Session,
    user_id: int,
    project_id: int
):

    project = repo.get_project_by_id(
        db,
        user_id,
        project_id
    )

    if project is None:

        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    return project


def validate_project_dates(
    start_date,
    target_date
):

    if (
        start_date is not None
        and target_date is not None
        and target_date < start_date
    ):

        raise HTTPException(
            status_code=422,
            detail="Target date cannot be before start date"
        )


def normalize_project_urls(payload: dict):

    url_fields = (
        "github_url",
        "deployment_url",
        "documentation_url"
    )

    for field in url_fields:

        if field in payload and payload[field] is not None:

            payload[field] = str(payload[field])

    return payload


def calculate_project_status(progress: Decimal):

    if progress == 0:
        return "planned"

    if progress == 100:
        return "completed"

    return "in_progress"

# ==========================================
# CREATE PROJECT
# ==========================================

def create_project(
    db: Session,
    user_id: int,
    data: ProjectCreate
):

    validate_project_dates(
        data.start_date,
        data.target_date
    )

    payload = data.model_dump()

    payload = normalize_project_urls(payload)

    payload["status"] = calculate_project_status(
        data.progress_percentage
    )

    payload["completed_at"] = (
        utc_now()
        if payload["status"] == "completed"
        else None
    )

    try:

        project = repo.create_project(
            db,
            user_id,
            payload
        )

        db.commit()

        return project

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)

# ==========================================
# GET PROJECTS
# ==========================================

def get_projects(
    db: Session,
    user_id: int,
    project_type: str | None = None,
    status: str | None = None,
    is_portfolio_project: bool | None = None,
    search: str | None = None
):

    return repo.get_projects(
        db=db,
        user_id=user_id,
        project_type=project_type,
        status=status,
        is_portfolio_project=is_portfolio_project,
        search=search
    )


def get_project(
    db: Session,
    user_id: int,
    project_id: int
):

    return require_project(
        db,
        user_id,
        project_id
    )

# ==========================================
# UPDATE PROJECT
# ==========================================

def update_project(
    db: Session,
    user_id: int,
    project_id: int,
    data: ProjectUpdate
):

    project = require_project(
        db,
        user_id,
        project_id
    )

    payload = data.model_dump(
        exclude_unset=True
    )

    if not payload:
        return project

    payload = normalize_project_urls(payload)

    start_date = payload.get(
        "start_date",
        project.start_date
    )

    target_date = payload.get(
        "target_date",
        project.target_date
    )

    validate_project_dates(
        start_date,
        target_date
    )

    try:

        project = repo.update_project(
            db,
            project,
            payload
        )

        db.commit()

        return project

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)

# ==========================================
# UPDATE PROJECT PROGRESS
# ==========================================

def update_project_progress(
    db: Session,
    user_id: int,
    project_id: int,
    data: ProjectProgressUpdate
):

    project = require_project(
        db,
        user_id,
        project_id
    )

    if project.status in {
        "cancelled",
        "on_hold"
    }:

        raise HTTPException(
            status_code=409,
            detail="Resume the project before updating progress"
        )

    new_progress = data.progress_percentage

    new_status = calculate_project_status(
        new_progress
    )

    completed_at = None

    if new_status == "completed":

        completed_at = (
            project.completed_at
            or utc_now()
        )

    payload = {
        "progress_percentage": new_progress,
        "status": new_status,
        "completed_at": completed_at
    }

    try:

        project = repo.update_project(
            db,
            project,
            payload
        )

        db.commit()

        return project

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)

# ==========================================
# PROJECT STATUS TRANSITIONS
# ==========================================

PROJECT_TRANSITIONS = {

    "planned": {
        "in_progress",
        "cancelled"
    },

    "in_progress": {
        "planned",
        "completed",
        "on_hold",
        "cancelled"
    },

    "on_hold": {
        "in_progress",
        "cancelled"
    },

    "completed": {
        "in_progress"
    },

    "cancelled": {
        "planned",
        "in_progress"
    }
}


def update_project_status(
    db: Session,
    user_id: int,
    project_id: int,
    data: ProjectStatusUpdate
):

    project = require_project(
        db,
        user_id,
        project_id
    )

    current_status = project.status
    new_status = data.status

    if current_status == new_status:
        return project

    allowed_statuses = PROJECT_TRANSITIONS.get(
        current_status,
        set()
    )

    if new_status not in allowed_statuses:

        raise HTTPException(
            status_code=409,
            detail=(
                f"Cannot change project status "
                f"from {current_status} to {new_status}"
            )
        )

    progress = project.progress_percentage

    if new_status == "planned":

        progress = Decimal("0")

    elif new_status == "completed":

        progress = Decimal("100")

    elif new_status == "in_progress":

        if progress == Decimal("100"):

            raise HTTPException(
                status_code=409,
                detail=(
                    "Reduce project progress below 100 "
                    "before reopening the project"
                )
            )

    payload = {
        "status": new_status,
        "progress_percentage": progress,
        "completed_at": (
            utc_now()
            if new_status == "completed"
            else None
        )
    }

    try:

        project = repo.update_project(
            db,
            project,
            payload
        )

        db.commit()

        return project

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)

# ==========================================
# DELETE PROJECT
# ==========================================

def delete_project(
    db: Session,
    user_id: int,
    project_id: int
):

    project = require_project(
        db,
        user_id,
        project_id
    )

    try:

        repo.delete_project(
            db,
            project
        )

        db.commit()

        return {
            "message": "Project deleted successfully"
        }

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)

# ==========================================
# RESOURCE VALIDATION
# ==========================================

def require_resource(
    db: Session,
    user_id: int,
    resource_id: int
):

    resource = repo.get_resource_by_id(
        db,
        user_id,
        resource_id
    )

    if resource is None:

        raise HTTPException(
            status_code=404,
            detail="Resource not found"
        )

    return resource


def normalize_resource_url(payload: dict):

    if (
        "resource_url" in payload
        and payload["resource_url"] is not None
    ):

        payload["resource_url"] = str(
            payload["resource_url"]
        )

    return payload


def calculate_resource_status(progress: Decimal):

    if progress == 0:
        return "not_started"

    if progress == 100:
        return "completed"

    return "in_progress"

# ==========================================
# CREATE RESOURCE
# ==========================================

def create_resource(
    db: Session,
    user_id: int,
    data: ResourceCreate
):

    if data.skill_id is not None:

        require_skill(
            db,
            data.skill_id
        )

    payload = data.model_dump()

    payload = normalize_resource_url(payload)

    payload["status"] = calculate_resource_status(
        data.progress_percentage
    )

    payload["completed_at"] = (
        utc_now()
        if payload["status"] == "completed"
        else None
    )

    try:

        resource = repo.create_resource(
            db,
            user_id,
            payload
        )

        db.commit()

        return resource

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)

# ==========================================
# GET RESOURCES
# ==========================================

def get_resources(
    db: Session,
    user_id: int,
    skill_id: int | None = None,
    resource_type: str | None = None,
    difficulty_level: str | None = None,
    status: str | None = None,
    is_free: bool | None = None,
    is_bookmarked: bool | None = None,
    search: str | None = None
):

    return repo.get_resources(
        db=db,
        user_id=user_id,
        skill_id=skill_id,
        resource_type=resource_type,
        difficulty_level=difficulty_level,
        status=status,
        is_free=is_free,
        is_bookmarked=is_bookmarked,
        search=search
    )


def get_resource(
    db: Session,
    user_id: int,
    resource_id: int
):

    return require_resource(
        db,
        user_id,
        resource_id
    )

# ==========================================
# UPDATE RESOURCE
# ==========================================

def update_resource(
    db: Session,
    user_id: int,
    resource_id: int,
    data: ResourceUpdate
):

    resource = require_resource(
        db,
        user_id,
        resource_id
    )

    payload = data.model_dump(
        exclude_unset=True
    )

    if not payload:
        return resource

    if (
        "skill_id" in payload
        and payload["skill_id"] is not None
    ):

        require_skill(
            db,
            payload["skill_id"]
        )

    payload = normalize_resource_url(payload)

    try:

        resource = repo.update_resource(
            db,
            resource,
            payload
        )

        # Reload skill relationship if association changed
        if "skill_id" in payload:

            db.expire(
                resource,
                ["skill"]
            )

        db.commit()

        return resource

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)

# ==========================================
# UPDATE RESOURCE PROGRESS
# ==========================================

def update_resource_progress(
    db: Session,
    user_id: int,
    resource_id: int,
    data: ResourceProgressUpdate
):

    resource = require_resource(
        db,
        user_id,
        resource_id
    )

    new_progress = data.progress_percentage

    new_status = calculate_resource_status(
        new_progress
    )

    completed_at = None

    if new_status == "completed":

        completed_at = (
            resource.completed_at
            or utc_now()
        )

    payload = {
        "progress_percentage": new_progress,
        "status": new_status,
        "completed_at": completed_at
    }

    try:

        resource = repo.update_resource(
            db,
            resource,
            payload
        )

        db.commit()

        return resource

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)

# ==========================================
# UPDATE RESOURCE STATUS
# ==========================================

def update_resource_status(
    db: Session,
    user_id: int,
    resource_id: int,
    data: ResourceStatusUpdate
):

    resource = require_resource(
        db,
        user_id,
        resource_id
    )

    new_status = data.status

    if resource.status == new_status:
        return resource

    progress = resource.progress_percentage

    if new_status == "not_started":

        progress = Decimal("0")

    elif new_status == "completed":

        progress = Decimal("100")

    elif new_status == "in_progress":

        if progress == Decimal("100"):

            raise HTTPException(
                status_code=409,
                detail=(
                    "Reduce resource progress below 100 "
                    "before reopening"
                )
            )

    payload = {
        "status": new_status,
        "progress_percentage": progress,
        "completed_at": (
            utc_now()
            if new_status == "completed"
            else None
        )
    }

    try:

        resource = repo.update_resource(
            db,
            resource,
            payload
        )

        db.commit()

        return resource

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)

# ==========================================
# UPDATE RESOURCE BOOKMARK
# ==========================================

def update_resource_bookmark(
    db: Session,
    user_id: int,
    resource_id: int,
    data: ResourceBookmarkUpdate
):

    resource = require_resource(
        db,
        user_id,
        resource_id
    )

    if resource.is_bookmarked == data.is_bookmarked:

        return resource

    payload = {
        "is_bookmarked": data.is_bookmarked
    }

    try:

        resource = repo.update_resource(
            db,
            resource,
            payload
        )

        db.commit()

        return resource

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)

# ==========================================
# DELETE RESOURCE
# ==========================================

def delete_resource(
    db: Session,
    user_id: int,
    resource_id: int
):

    resource = require_resource(
        db,
        user_id,
        resource_id
    )

    try:

        repo.delete_resource(
            db,
            resource
        )

        db.commit()

        return {
            "message": "Resource deleted successfully"
        }

    except SQLAlchemyError as exc:

        handle_database_error(db, exc)
