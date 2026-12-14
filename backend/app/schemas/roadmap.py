
from datetime import date, datetime
from decimal import Decimal
from typing import Literal

from pydantic import (
    Field,
    ConfigDict,
    model_validator
)

from app.schemas.common import (
    BaseSchema,
    RequestSchema
)


# ==========================================
# ENUM TYPES
# ==========================================

RoadmapDifficulty = Literal[
    "beginner",
    "intermediate",
    "advanced"
]

RoadmapStatus = Literal[
    "pending",
    "in_progress",
    "completed",
    "cancelled"
]

RoadmapStepStatus = Literal[
    "pending",
    "in_progress",
    "completed",
    "skipped"
]

RoadmapStepPriority = Literal[
    "low",
    "medium",
    "high"
]

RoadmapGeneratedBy = Literal[
    "manual",
    "ai"
]


# ==========================================
# ROADMAP CREATE
# ==========================================

class RoadmapCreate(RequestSchema):

    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid"
    )

    career_goal_id: int | None = Field(
        default=None,
        gt=0
    )

    title: str = Field(
        min_length=2,
        max_length=255
    )

    description: str | None = None

    difficulty_level: RoadmapDifficulty = "beginner"

    start_date: date

    target_date: date | None = None

    @model_validator(mode="after")
    def validate_dates(self):

        if (
            self.target_date is not None
            and self.target_date < self.start_date
        ):
            raise ValueError(
                "Target date cannot be before start date"
            )

        return self


# ==========================================
# ROADMAP UPDATE
# ==========================================

class RoadmapUpdate(RequestSchema):

    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid"
    )

    career_goal_id: int | None = Field(
        default=None,
        gt=0
    )

    title: str | None = Field(
        default=None,
        min_length=2,
        max_length=255
    )

    description: str | None = None

    difficulty_level: RoadmapDifficulty | None = None

    start_date: date | None = None

    target_date: date | None = None

    @model_validator(mode="before")
    @classmethod
    def reject_invalid_nulls(cls, data):

        required_fields = {
            "title",
            "difficulty_level",
            "start_date"
        }

        if isinstance(data, dict):

            for field in required_fields:

                if field in data and data[field] is None:

                    raise ValueError(
                        f"{field} cannot be null"
                    )

        return data

    @model_validator(mode="after")
    def validate_dates(self):

        if (
            self.start_date is not None
            and self.target_date is not None
            and self.target_date < self.start_date
        ):
            raise ValueError(
                "Target date cannot be before start date"
            )

        return self


# ==========================================
# ROADMAP STATUS UPDATE
# ==========================================

class RoadmapStatusUpdate(RequestSchema):

    status: RoadmapStatus


# ==========================================
# ROADMAP STEP CREATE
# ==========================================

class RoadmapStepCreate(RequestSchema):

    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid"
    )

    skill_id: int | None = Field(
        default=None,
        gt=0
    )

    title: str = Field(
        min_length=2,
        max_length=255
    )

    description: str | None = None

    step_number: int = Field(gt=0)

    estimated_hours: Decimal | None = Field(
        default=None,
        gt=0,
        max_digits=8,
        decimal_places=2
    )

    start_date: date | None = None

    target_date: date | None = None

    priority: RoadmapStepPriority = "medium"

    @model_validator(mode="after")
    def validate_dates(self):

        if (
            self.start_date is not None
            and self.target_date is not None
            and self.target_date < self.start_date
        ):
            raise ValueError(
                "Target date cannot be before start date"
            )

        return self


# ==========================================
# ROADMAP STEP UPDATE
# ==========================================

class RoadmapStepUpdate(RequestSchema):

    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid"
    )

    skill_id: int | None = Field(
        default=None,
        gt=0
    )

    title: str | None = Field(
        default=None,
        min_length=2,
        max_length=255
    )

    description: str | None = None

    step_number: int | None = Field(
        default=None,
        gt=0
    )

    estimated_hours: Decimal | None = Field(
        default=None,
        gt=0,
        max_digits=8,
        decimal_places=2
    )

    start_date: date | None = None

    target_date: date | None = None

    priority: RoadmapStepPriority | None = None

    @model_validator(mode="before")
    @classmethod
    def reject_invalid_nulls(cls, data):

        required_fields = {
            "title",
            "step_number",
            "priority"
        }

        if isinstance(data, dict):

            for field in required_fields:

                if field in data and data[field] is None:

                    raise ValueError(
                        f"{field} cannot be null"
                    )

        return data

    @model_validator(mode="after")
    def validate_dates(self):

        if (
            self.start_date is not None
            and self.target_date is not None
            and self.target_date < self.start_date
        ):
            raise ValueError(
                "Target date cannot be before start date"
            )

        return self


# ==========================================
# ROADMAP STEP STATUS UPDATE
# ==========================================

class RoadmapStepStatusUpdate(RequestSchema):

    status: RoadmapStepStatus


# ==========================================
# ROADMAP STEP RESPONSE
# ==========================================

class RoadmapStepResponse(BaseSchema):

    step_id: int

    roadmap_id: int

    skill_id: int | None

    title: str

    description: str | None

    step_number: int

    estimated_hours: Decimal | None

    start_date: date | None

    target_date: date | None

    priority: RoadmapStepPriority

    status: RoadmapStepStatus

    completed_at: datetime | None

    created_at: datetime

    updated_at: datetime


# ==========================================
# ROADMAP RESPONSE
# ==========================================

class RoadmapResponse(BaseSchema):

    roadmap_id: int

    user_id: int

    career_goal_id: int | None

    title: str

    description: str | None

    difficulty_level: RoadmapDifficulty

    start_date: date

    target_date: date | None

    generated_by: RoadmapGeneratedBy

    status: RoadmapStatus

    completed_at: datetime | None

    created_at: datetime

    updated_at: datetime


# ==========================================
# ROADMAP DETAIL RESPONSE
# ==========================================

class RoadmapDetailResponse(RoadmapResponse):

    steps: list[RoadmapStepResponse]


# ==========================================
# ROADMAP PROGRESS RESPONSE
# ==========================================

class RoadmapProgressResponse(BaseSchema):

    roadmap_id: int

    total_steps: int = Field(ge=0)

    pending_steps: int = Field(ge=0)

    in_progress_steps: int = Field(ge=0)

    completed_steps: int = Field(ge=0)

    skipped_steps: int = Field(ge=0)

    completion_percentage: float = Field(
        ge=0,
        le=100
    )

    resolved_percentage: float = Field(
        ge=0,
        le=100
    )

    total_estimated_hours: Decimal = Field(ge=0)

    completed_estimated_hours: Decimal = Field(ge=0)
