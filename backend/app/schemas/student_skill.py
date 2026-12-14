
from datetime import datetime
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

from app.schemas.skill import SkillResponse


ProficiencyLevel = Literal[
    "beginner",
    "intermediate",
    "advanced",
    "expert"
]


StudentSkillStatus = Literal[
    "not_started",
    "learning",
    "completed",
    "needs_revision"
]


# ==========================================
# ADD STUDENT SKILL
# ==========================================

class StudentSkillCreate(RequestSchema):

    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid"
    )

    skill_id: int = Field(gt=0)

    proficiency_level: ProficiencyLevel = "beginner"

    progress_percentage: Decimal = Field(
        default=Decimal("0"),
        ge=0,
        le=100,
        max_digits=5,
        decimal_places=2
    )

    experience_months: int = Field(
        default=0,
        ge=0
    )

    confidence_rating: int | None = Field(
        default=None,
        ge=1,
        le=5
    )

    is_target_skill: bool = False

    notes: str | None = None


# ==========================================
# UPDATE STUDENT SKILL
# ==========================================

class StudentSkillUpdate(RequestSchema):

    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid"
    )

    proficiency_level: ProficiencyLevel | None = None

    experience_months: int | None = Field(
        default=None,
        ge=0
    )

    confidence_rating: int | None = Field(
        default=None,
        ge=1,
        le=5
    )

    is_target_skill: bool | None = None

    notes: str | None = None

    @model_validator(mode="before")
    @classmethod
    def reject_invalid_nulls(cls, data):

        required_fields = {
            "proficiency_level",
            "experience_months",
            "is_target_skill"
        }

        if isinstance(data, dict):

            for field in required_fields:

                if field in data and data[field] is None:

                    raise ValueError(
                        f"{field} cannot be null"
                    )

        return data


# ==========================================
# UPDATE SKILL PROGRESS
# ==========================================

class StudentSkillProgressUpdate(RequestSchema):

    progress_percentage: Decimal = Field(
        ge=0,
        le=100,
        max_digits=5,
        decimal_places=2
    )


# ==========================================
# UPDATE SKILL STATUS
# ==========================================

class StudentSkillStatusUpdate(RequestSchema):

    status: StudentSkillStatus


# ==========================================
# STUDENT SKILL RESPONSE
# ==========================================

class StudentSkillResponse(BaseSchema):

    student_skill_id: int

    user_id: int

    skill_id: int

    proficiency_level: ProficiencyLevel

    progress_percentage: Decimal

    experience_months: int

    confidence_rating: int | None

    status: StudentSkillStatus

    is_target_skill: bool

    last_practiced_at: datetime | None

    notes: str | None

    created_at: datetime

    updated_at: datetime

    skill: SkillResponse
