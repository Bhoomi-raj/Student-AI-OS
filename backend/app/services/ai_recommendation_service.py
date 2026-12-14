
from datetime import datetime, timezone, timedelta
from collections import Counter
from math import ceil

from fastapi import HTTPException
from sqlalchemy.exc import SQLAlchemyError, IntegrityError
from sqlalchemy.orm import Session

from app.repositories import ai_repository as repo

from app.services.ai_conversation_service import (
    validate_pagination
)

from app.schemas.ai_recommendation import (
    AIRecommendationCreate,
    AIRecommendationStatusUpdate,
    AIRecommendationFeedbackUpdate,
    AIRecommendationListResponse,
    AIRecommendationStatistics
)


# ==========================================
# HELPERS
# ==========================================

def utc_now():

    return datetime.now(timezone.utc).replace(
        tzinfo=None
    )


def normalize_datetime(value):

    if value is None:
        return None

    if value.tzinfo is not None:
        return value.astimezone(
            timezone.utc
        ).replace(tzinfo=None)

    return value


def handle_database_error(db, error):

    db.rollback()

    if isinstance(error, IntegrityError):
        raise HTTPException(
            status_code=409,
            detail="Recommendation data conflict"
        ) from error

    raise HTTPException(
        status_code=500,
        detail="Recommendation database operation failed"
    ) from error


def require_recommendation(
    db: Session,
    user_id: int,
    recommendation_id: int
):

    recommendation = repo.get_recommendation_by_id(
        db,
        user_id,
        recommendation_id
    )

    if recommendation is None:
        raise HTTPException(
            status_code=404,
            detail="Recommendation not found"
        )

    return recommendation


# ==========================================
# EXPIRE OLD RECOMMENDATIONS
# ==========================================

def expire_recommendations(
    db: Session,
    user_id: int
):

    try:

        recommendations = repo.get_expired_recommendations(
            db,
            user_id,
            utc_now()
        )

        for recommendation in recommendations:

            repo.update_recommendation(
                db,
                recommendation,
                {"status": "expired"}
            )

        if recommendations:
            db.commit()

        return len(recommendations)

    except SQLAlchemyError as error:
        handle_database_error(db, error)


# ==========================================
# CREATE RECOMMENDATION
# ==========================================

def create_recommendation(
    db: Session,
    user_id: int,
    request: AIRecommendationCreate
):

    data = request.model_dump()

    data["expires_at"] = normalize_datetime(
        data["expires_at"]
    )

    if (
        data["expires_at"] is not None
        and data["expires_at"] <= utc_now()
    ):
        raise HTTPException(
            status_code=422,
            detail="Expiry must be in the future"
        )

    data["status"] = "pending"

    try:

        recommendation = repo.create_recommendation(
            db,
            user_id,
            data
        )

        db.commit()

        return recommendation

    except SQLAlchemyError as error:
        handle_database_error(db, error)


# ==========================================
# LIST RECOMMENDATIONS
# ==========================================

def get_recommendations(
    db: Session,
    user_id: int,
    recommendation_type=None,
    priority=None,
    status=None,
    search=None,
    page=1,
    page_size=20
):

    validate_pagination(page, page_size)

    expire_recommendations(db, user_id)

    items, total = repo.get_recommendations(
        db=db,
        user_id=user_id,
        recommendation_type=recommendation_type,
        priority=priority,
        status=status,
        search=search,
        page=page,
        page_size=page_size
    )

    return AIRecommendationListResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=ceil(total / page_size)
    )


# ==========================================
# GET SINGLE RECOMMENDATION
# ==========================================

def get_recommendation(
    db: Session,
    user_id: int,
    recommendation_id: int
):

    expire_recommendations(db, user_id)

    return require_recommendation(
        db,
        user_id,
        recommendation_id
    )


# ==========================================
# STATUS TRANSITIONS
# ==========================================

ALLOWED_STATUS_TRANSITIONS = {
    "pending": {"accepted", "rejected"},
    "accepted": {"completed"},
    "rejected": set(),
    "completed": set(),
    "expired": set()
}


def validate_status_transition(
    current_status,
    new_status
):

    if current_status == new_status:
        return

    allowed = ALLOWED_STATUS_TRANSITIONS.get(
        current_status,
        set()
    )

    if new_status not in allowed:
        raise HTTPException(
            status_code=409,
            detail=(
                f"Cannot change recommendation from "
                f"{current_status} to {new_status}"
            )
        )


# ==========================================
# UPDATE RECOMMENDATION STATUS
# ==========================================

def update_recommendation_status(
    db: Session,
    user_id: int,
    recommendation_id: int,
    request: AIRecommendationStatusUpdate
):

    recommendation = get_recommendation(
        db,
        user_id,
        recommendation_id
    )

    validate_status_transition(
        recommendation.status,
        request.status
    )

    data = {}

    if recommendation.status != request.status:

        data["status"] = request.status

        if request.status in ("accepted", "rejected"):
            data["responded_at"] = utc_now()

        if request.status == "completed":
            data["completed_at"] = utc_now()

    if "feedback" in request.model_fields_set:
        data["feedback"] = request.feedback

    if not data:
        return recommendation

    try:

        recommendation = repo.update_recommendation(
            db,
            recommendation,
            data
        )

        db.commit()

        return recommendation

    except SQLAlchemyError as error:
        handle_database_error(db, error)


# ==========================================
# UPDATE FEEDBACK
# ==========================================

def update_recommendation_feedback(
    db: Session,
    user_id: int,
    recommendation_id: int,
    request: AIRecommendationFeedbackUpdate
):

    recommendation = require_recommendation(
        db,
        user_id,
        recommendation_id
    )

    try:

        recommendation = repo.update_recommendation(
            db,
            recommendation,
            {"feedback": request.feedback}
        )

        db.commit()

        return recommendation

    except SQLAlchemyError as error:
        handle_database_error(db, error)


# ==========================================
# DELETE RECOMMENDATION
# ==========================================

def delete_recommendation(
    db: Session,
    user_id: int,
    recommendation_id: int
):

    recommendation = require_recommendation(
        db,
        user_id,
        recommendation_id
    )

    try:

        repo.delete_recommendation(
            db,
            recommendation
        )

        db.commit()

        return {
            "message": "Recommendation deleted successfully"
        }

    except SQLAlchemyError as error:
        handle_database_error(db, error)


# ==========================================
# RECOMMENDATION STATISTICS
# ==========================================

def calculate_recommendation_statistics(
    recommendations
):

    statuses = Counter(
        item.status
        for item in recommendations
    )

    priorities = Counter(
        item.priority
        for item in recommendations
    )

    types = Counter(
        item.recommendation_type
        for item in recommendations
    )

    confidence_scores = [
        float(item.confidence_score)
        for item in recommendations
        if item.confidence_score is not None
    ]

    accepted = (
        statuses["accepted"]
        + statuses["completed"]
    )

    responded = accepted + statuses["rejected"]

    acceptance_percentage = (
        round(accepted / responded * 100, 2)
        if responded else 0.0
    )

    completion_percentage = (
        round(
            statuses["completed"] / accepted * 100,
            2
        )
        if accepted else 0.0
    )

    return AIRecommendationStatistics(

        total_recommendations=len(recommendations),

        pending_recommendations=statuses["pending"],
        accepted_recommendations=statuses["accepted"],
        rejected_recommendations=statuses["rejected"],
        completed_recommendations=statuses["completed"],
        expired_recommendations=statuses["expired"],

        low_priority=priorities["low"],
        medium_priority=priorities["medium"],
        high_priority=priorities["high"],
        critical_priority=priorities["critical"],

        academic_recommendations=types["academic"],
        attendance_recommendations=types["attendance"],
        career_recommendations=types["career"],
        skill_gap_recommendations=types["skill_gap"],
        productivity_recommendations=types["productivity"],
        study_plan_recommendations=types["study_plan"],
        resource_recommendations=types["resource"],
        other_recommendations=types["other"],

        average_confidence=(
            round(
                sum(confidence_scores)
                / len(confidence_scores),
                4
            )
            if confidence_scores else None
        ),

        acceptance_percentage=acceptance_percentage,

        completion_percentage=completion_percentage
    )


def get_recommendation_statistics(
    db: Session,
    user_id: int
):

    expire_recommendations(db, user_id)

    recommendations = repo.get_all_recommendations(
        db,
        user_id
    )

    return calculate_recommendation_statistics(
        recommendations
    )

# ==========================================
# AUTOMATIC RECOMMENDATION GENERATION
# ==========================================

from app.ai import recommendation_engine

from app.services import ai_context_service

from app.schemas.ai_recommendation import (
    AIRecommendationGenerateRequest,
    AIRecommendationGenerateResponse
)


def generate_student_recommendations(
    db: Session,
    user_id: int,
    request: AIRecommendationGenerateRequest
):

    expire_recommendations(
        db,
        user_id
    )

    context = ai_context_service.build_student_context(
        db=db,
        user_id=user_id,
        conversation_type="general"
    )

    candidates = recommendation_engine.generate_recommendations(
        student_context=context,
        recommendation_type=request.recommendation_type,
        max_recommendations=100
    )

    existing = repo.get_all_recommendations(
        db,
        user_id
    )

    recent_cutoff = utc_now() - timedelta(days=7)

    existing_keys = {

        (
            item.recommendation_type,
            item.title.strip().lower()
        )

        for item in existing

        if item.status in ("pending", "accepted")
        or (
            item.created_at is not None
            and normalize_datetime(
                item.created_at
            ) >= recent_cutoff
        )
    }

    created = []

    try:

        for candidate in candidates:

            key = (
                candidate.recommendation_type,
                candidate.title.strip().lower()
            )

            if key in existing_keys:
                continue

            data = candidate.model_dump()

            data["status"] = "pending"

            recommendation = repo.create_recommendation(
                db=db,
                user_id=user_id,
                data=data
            )

            created.append(recommendation)

            existing_keys.add(key)

            if len(created) >= request.max_recommendations:
                break

        db.commit()

    except SQLAlchemyError as error:

        handle_database_error(db, error)

    return AIRecommendationGenerateResponse(

        generated_count=len(created),

        recommendations=created,

        generated_at=utc_now()
    )
