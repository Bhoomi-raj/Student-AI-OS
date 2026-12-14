
from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import (
    Field,
    ConfigDict,
    HttpUrl,
    model_validator
)

from app.schemas.common import (
    BaseSchema,
    RequestSchema
)

from app.schemas.skill import SkillResponse


# ==========================================
# ENUM TYPES
# ==========================================

ResourceType = Literal[
    "course",
    "video",
    "article",
    "book",
    "documentation",
    "coding_sheet",
    "practice_platform",
    "other"
]

ResourceDifficulty = Literal[
    "beginner",
    "intermediate",
    "advanced",
    "all_levels"
]

ResourceStatus = Literal[
    "not_started",
    "in_progress",
    "completed"
]


# ==========================================
# RESOURCE CREATE
# ==========================================

class ResourceCreate(RequestSchema):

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

    resource_type: ResourceType

    resource_url: HttpUrl

    difficulty_level: ResourceDifficulty = "all_levels"

    estimated_hours: Decimal | None = Field(
        default=None,
        gt=0,
        max_digits=8,
        decimal_places=2
    )

    is_free: bool = True

    is_bookmarked: bool = False

    progress_percentage: Decimal = Field(
        default=Decimal("0"),
        ge=0,
        le=100,
        max_digits=5,
        decimal_places=2
    )

    notes: str | None = None


# ==========================================
# RESOURCE UPDATE
# ==========================================

class ResourceUpdate(RequestSchema):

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

    resource_type: ResourceType | None = None

    resource_url: HttpUrl | None = None

    difficulty_level: ResourceDifficulty | None = None

    estimated_hours: Decimal | None = Field(
        default=None,
        gt=0,
        max_digits=8,
        decimal_places=2
    )

    is_free: bool | None = None

    notes: str | None = None

    @model_validator(mode="before")
    @classmethod
    def reject_invalid_nulls(cls, data):

        required_fields = {
            "title",
            "resource_type",
            "resource_url",
            "difficulty_level",
            "is_free"
        }

        if isinstance(data, dict):

            for field in required_fields:

                if field in data and data[field] is None:

                    raise ValueError(
                        f"{field} cannot be null"
                    )

        return data


# ==========================================
# RESOURCE PROGRESS UPDATE
# ==========================================

class ResourceProgressUpdate(RequestSchema):

    progress_percentage: Decimal = Field(
        ge=0,
        le=100,
        max_digits=5,
        decimal_places=2
    )


# ==========================================
# RESOURCE STATUS UPDATE
# ==========================================

class ResourceStatusUpdate(RequestSchema):

    status: ResourceStatus


# ==========================================
# RESOURCE BOOKMARK UPDATE
# ==========================================

class ResourceBookmarkUpdate(RequestSchema):

    is_bookmarked: bool


# ==========================================
# RESOURCE RESPONSE
# ==========================================

class ResourceResponse(BaseSchema):

    resource_id: int

    user_id: int

    skill_id: int | None

    title: str

    description: str | None

    resource_type: ResourceType

    resource_url: str

    difficulty_level: ResourceDifficulty

    estimated_hours: Decimal | None

    is_free: bool

    is_bookmarked: bool

    progress_percentage: Decimal

    status: ResourceStatus

    completed_at: datetime | None

    notes: str | None

    created_at: datetime

    updated_at: datetime

    skill: SkillResponse | None = None
