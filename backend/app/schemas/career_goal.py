
from datetime import date, datetime
from decimal import Decimal
from typing import Literal

from pydantic import (
    ConfigDict,
    Field,
    model_validator
)

from app.schemas.common import (
    BaseSchema,
    RequestSchema
)


EmploymentType = Literal[
    "internship",
    "full_time",
    "part_time",
    "freelance"
]

CareerGoalPriority = Literal[
    "low",
    "medium",
    "high"
]

CareerGoalStatus = Literal[
    "pending",
    "in_progress",
    "achieved",
    "cancelled"
]


# ==========================================
# CREATE CAREER GOAL
# ==========================================

class CareerGoalCreate(RequestSchema):

    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid"
    )

    title: str = Field(
        min_length=2,
        max_length=255
    )

    description: str | None = None

    target_role: str = Field(
        min_length=2,
        max_length=150
    )

    target_company: str | None = Field(
        default=None,
        max_length=255
    )

    preferred_location: str | None = Field(
        default=None,
        max_length=255
    )

    employment_type: EmploymentType

    expected_annual_salary: Decimal | None = Field(
        default=None,
        gt=0,
        max_digits=12,
        decimal_places=2
    )

    expected_monthly_stipend: Decimal | None = Field(
        default=None,
        gt=0,
        max_digits=12,
        decimal_places=2
    )

    currency: str = Field(
        default="INR",
        pattern=r"^[A-Z]{3}$"
    )

    target_date: date | None = None

    priority: CareerGoalPriority = "medium"


# ==========================================
# UPDATE CAREER GOAL
# ==========================================

class CareerGoalUpdate(RequestSchema):

    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid"
    )

    title: str | None = Field(
        default=None,
        min_length=2,
        max_length=255
    )

    description: str | None = None

    target_role: str | None = Field(
        default=None,
        min_length=2,
        max_length=150
    )

    target_company: str | None = Field(
        default=None,
        max_length=255
    )

    preferred_location: str | None = Field(
        default=None,
        max_length=255
    )

    employment_type: EmploymentType | None = None

    expected_annual_salary: Decimal | None = Field(
        default=None,
        gt=0,
        max_digits=12,
        decimal_places=2
    )

    expected_monthly_stipend: Decimal | None = Field(
        default=None,
        gt=0,
        max_digits=12,
        decimal_places=2
    )

    currency: str | None = Field(
        default=None,
        pattern=r"^[A-Z]{3}$"
    )

    target_date: date | None = None

    priority: CareerGoalPriority | None = None

    @model_validator(mode="before")
    @classmethod
    def reject_invalid_nulls(cls, data):

        required_fields = {
            "title",
            "target_role",
            "employment_type",
            "currency",
            "priority"
        }

        if isinstance(data, dict):

            for field in required_fields:

                if field in data and data[field] is None:

                    raise ValueError(
                        f"{field} cannot be null"
                    )

        return data


# ==========================================
# CAREER GOAL STATUS UPDATE
# ==========================================

class CareerGoalStatusUpdate(RequestSchema):

    status: CareerGoalStatus


# ==========================================
# CAREER GOAL RESPONSE
# ==========================================

class CareerGoalResponse(BaseSchema):

    career_goal_id: int

    user_id: int

    title: str

    description: str | None

    target_role: str

    target_company: str | None

    preferred_location: str | None

    employment_type: EmploymentType

    expected_annual_salary: Decimal | None

    expected_monthly_stipend: Decimal | None

    currency: str

    target_date: date | None

    priority: CareerGoalPriority

    status: CareerGoalStatus

    achieved_at: datetime | None

    created_at: datetime

    updated_at: datetime
