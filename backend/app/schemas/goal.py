from datetime import date, datetime
from decimal import Decimal
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    model_validator
)

GoalCategory = Literal[
    "academic",
    "career",
    "personal",
    "other",
    "dsa",
    "skills"
]

GoalType = Literal[
    "short_term",
    "long_term"
]
GoalPeriod = Literal[
    "daily",
    "weekly",
    "monthly",
    "long_term"
]
GoalPriority = Literal[
    "low",
    "medium",
    "high"
]

GoalStatus = Literal[
    "pending",
    "in_progress",
    "completed",
    "cancelled"
]


class GoalBase(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    title: str = Field(
        min_length=1,
        max_length=255
    )

    description: str | None = None

    category: GoalCategory = "personal"

    goal_type: GoalType
    period: GoalPeriod = "long_term"

    target_value: Decimal = Field(
        default=Decimal("100"),
        gt=0,
        max_digits=12,
        decimal_places=2
    )

    current_value: Decimal = Field(
        default=Decimal("0"),
        ge=0,
        max_digits=12,
        decimal_places=2
    )

    unit: str = Field(
        default="percent",
        min_length=1,
        max_length=50
)
    start_date: date

    target_date: date | None = None

    progress_percentage: Decimal = Field(
        default=Decimal("0"),
        ge=0,
        le=100,
        max_digits=5,
        decimal_places=2
    )

    priority: GoalPriority = "medium"

    status: GoalStatus = "pending"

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


class GoalCreate(GoalBase):
    pass


class GoalUpdate(BaseModel):
    period: GoalPeriod | None = None

    target_value: Decimal | None = Field(
        default=None,
        gt=0,
        max_digits=12,
        decimal_places=2,
    )

    current_value: Decimal | None = Field(
        default=None,
        ge=0,
        max_digits=12,
        decimal_places=2,
    )

    unit: str | None = Field(
        default=None,
        min_length=1,
        max_length=50,
    )
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    title: str | None = Field(
        default=None,
        min_length=1,
        max_length=255
    )

    description: str | None = None

    category: GoalCategory | None = None

    goal_type: GoalType | None = None

    start_date: date | None = None

    target_date: date | None = None

    progress_percentage: Decimal | None = Field(
        default=None,
        ge=0,
        le=100,
        max_digits=5,
        decimal_places=2
    )

    priority: GoalPriority | None = None

    status: GoalStatus | None = None


class GoalProgressUpdate(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )

    progress_percentage: Decimal = Field(
        ge=0,
        le=100,
        max_digits=5,
        decimal_places=2
    )


class GoalResponse(GoalBase):

    model_config = ConfigDict(
        from_attributes=True
    )

    goal_id: int

    user_id: int

    completed_at: datetime | None = None

    created_at: datetime

    updated_at: datetime