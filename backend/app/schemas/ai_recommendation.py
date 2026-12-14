
from datetime import datetime
from decimal import Decimal
from typing import Literal, Any

from pydantic import Field, field_validator

from app.schemas.common import BaseSchema, RequestSchema


RecommendationType = Literal[
    "academic",
    "attendance",
    "career",
    "skill_gap",
    "productivity",
    "study_plan",
    "resource",
    "other"
]

RecommendationPriority = Literal[
    "low",
    "medium",
    "high",
    "critical"
]

RecommendationStatus = Literal[
    "pending",
    "accepted",
    "rejected",
    "completed",
    "expired"
]


# ==========================================
# INTERNAL RECOMMENDATION CREATION
# ==========================================

class AIRecommendationCreate(RequestSchema):

    title: str = Field(
        min_length=1,
        max_length=255
    )

    description: str = Field(
        min_length=1,
        max_length=10000
    )

    recommendation_type: RecommendationType

    priority: RecommendationPriority = "medium"

    confidence_score: Decimal | None = Field(
        default=None,
        ge=0,
        le=1,
        max_digits=5,
        decimal_places=4
    )

    context_data: dict[str, Any] | None = None

    expires_at: datetime | None = None

    @field_validator(
        "title",
        "description",
        mode="before"
    )
    @classmethod
    def strip_text(cls, value):

        if isinstance(value, str):
            return value.strip()

        return value


# ==========================================
# RECOMMENDATION STATUS UPDATE
# ==========================================

class AIRecommendationStatusUpdate(RequestSchema):

    status: Literal[
        "accepted",
        "rejected",
        "completed"
    ]

    feedback: str | None = Field(
        default=None,
        max_length=2000
    )


# ==========================================
# RECOMMENDATION FEEDBACK
# ==========================================

class AIRecommendationFeedbackUpdate(RequestSchema):

    feedback: str | None = Field(
        max_length=2000
    )


# ==========================================
# RECOMMENDATION GENERATION REQUEST
# ==========================================

class AIRecommendationGenerateRequest(RequestSchema):

    recommendation_type: RecommendationType | None = None

    max_recommendations: int = Field(
        default=5,
        ge=1,
        le=20
    )


# ==========================================
# RECOMMENDATION RESPONSE
# ==========================================

class AIRecommendationResponse(BaseSchema):

    recommendation_id: int

    user_id: int

    title: str

    description: str

    recommendation_type: RecommendationType

    priority: RecommendationPriority

    confidence_score: Decimal | None = None

    status: RecommendationStatus

    feedback: str | None = None

    expires_at: datetime | None = None

    responded_at: datetime | None = None

    completed_at: datetime | None = None

    created_at: datetime

    updated_at: datetime


# ==========================================
# RECOMMENDATION LIST RESPONSE
# ==========================================

class AIRecommendationListResponse(BaseSchema):

    items: list[AIRecommendationResponse]

    total: int = Field(ge=0)

    page: int = Field(ge=1)

    page_size: int = Field(
        ge=1,
        le=100
    )

    total_pages: int = Field(ge=0)


# ==========================================
# RECOMMENDATION GENERATION RESPONSE
# ==========================================

class AIRecommendationGenerateResponse(BaseSchema):

    generated_count: int = Field(ge=0)

    recommendations: list[AIRecommendationResponse]

    generated_at: datetime


# ==========================================
# RECOMMENDATION STATISTICS
# ==========================================

class AIRecommendationStatistics(BaseSchema):

    total_recommendations: int = Field(ge=0)

    pending_recommendations: int = Field(ge=0)

    accepted_recommendations: int = Field(ge=0)

    rejected_recommendations: int = Field(ge=0)

    completed_recommendations: int = Field(ge=0)

    expired_recommendations: int = Field(ge=0)

    low_priority: int = Field(ge=0)

    medium_priority: int = Field(ge=0)

    high_priority: int = Field(ge=0)

    critical_priority: int = Field(ge=0)

    academic_recommendations: int = Field(ge=0)

    attendance_recommendations: int = Field(ge=0)

    career_recommendations: int = Field(ge=0)

    skill_gap_recommendations: int = Field(ge=0)

    productivity_recommendations: int = Field(ge=0)

    study_plan_recommendations: int = Field(ge=0)

    resource_recommendations: int = Field(ge=0)

    other_recommendations: int = Field(ge=0)

    average_confidence: float | None = Field(
        default=None,
        ge=0,
        le=1
    )

    acceptance_percentage: float = Field(
        ge=0,
        le=100
    )

    completion_percentage: float = Field(
        ge=0,
        le=100
    )
