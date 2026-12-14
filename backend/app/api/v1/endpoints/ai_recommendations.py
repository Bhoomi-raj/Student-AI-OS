
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User

from app.services import ai_recommendation_service as service

from app.schemas.common import MessageResponse

from app.schemas.ai_recommendation import (
    RecommendationType,
    RecommendationPriority,
    RecommendationStatus,
    AIRecommendationResponse,
    AIRecommendationListResponse,
    AIRecommendationStatusUpdate,
    AIRecommendationFeedbackUpdate,
    AIRecommendationGenerateRequest,
    AIRecommendationGenerateResponse,
    AIRecommendationStatistics
)


router = APIRouter(
    prefix="/ai/recommendations",
    tags=["AI Recommendations"]
)


@router.get(
    "",
    response_model=AIRecommendationListResponse
)
def get_recommendations(
    recommendation_type: RecommendationType | None = None,
    priority: RecommendationPriority | None = None,
    status: RecommendationStatus | None = None,
    search: str | None = Query(default=None, max_length=255),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return service.get_recommendations(
        db=db,
        user_id=current_user.user_id,
        recommendation_type=recommendation_type,
        priority=priority,
        status=status,
        search=search,
        page=page,
        page_size=page_size
    )


@router.post(
    "/generate",
    response_model=AIRecommendationGenerateResponse
)
def generate_recommendations(
    request: AIRecommendationGenerateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return service.generate_student_recommendations(
        db, current_user.user_id, request
    )


@router.get(
    "/statistics",
    response_model=AIRecommendationStatistics
)
def get_statistics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return service.get_recommendation_statistics(
        db, current_user.user_id
    )


@router.get(
    "/{recommendation_id}",
    response_model=AIRecommendationResponse
)
def get_recommendation(
    recommendation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return service.get_recommendation(
        db, current_user.user_id, recommendation_id
    )


@router.patch(
    "/{recommendation_id}/status",
    response_model=AIRecommendationResponse
)
def update_status(
    recommendation_id: int,
    request: AIRecommendationStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return service.update_recommendation_status(
        db, current_user.user_id,
        recommendation_id, request
    )


@router.patch(
    "/{recommendation_id}/feedback",
    response_model=AIRecommendationResponse
)
def update_feedback(
    recommendation_id: int,
    request: AIRecommendationFeedbackUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return service.update_recommendation_feedback(
        db, current_user.user_id,
        recommendation_id, request
    )


@router.delete(
    "/{recommendation_id}",
    response_model=MessageResponse
)
def delete_recommendation(
    recommendation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return service.delete_recommendation(
        db, current_user.user_id, recommendation_id
    )
