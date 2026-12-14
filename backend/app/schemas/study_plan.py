from datetime import date, datetime, time
from decimal import Decimal
from typing import Literal, Any

from pydantic import BaseModel, ConfigDict, Field, model_validator


PlanCategory = Literal[
    "academic",
    "career",
    "mixed"
]

PlanType = Literal[
    "daily",
    "weekly",
    "monthly",
    "custom"
]

PlanGenerator = Literal[
    "manual",
    "ai"
]

PlanStatus = Literal[
    "upcoming",
    "active",
    "completed",
    "cancelled"
]

PlanItemPriority = Literal[
    "low",
    "medium",
    "high"
]

PlanItemStatus = Literal[
    "pending",
    "in_progress",
    "completed",
    "skipped",
    "cancelled"
]

PlanBlockType = Literal[
    "study",
    "break"
]

PlanItemCategory = Literal[
    "academic",
    "career",
    "personal",
    "other",
    "dsa",
    "skills"
]
# =====================================
# STUDY PLAN ITEM
# =====================================

class StudyPlanItemBase(BaseModel):
    block_type: PlanBlockType = "study"

    category: PlanItemCategory | None = None

    source: str | None = Field(
        default=None,
        max_length=50
    )

    source_id: int | None = Field(
        default=None,
        gt=0
    )

    score: Decimal | None = Field(
        default=None,
        max_digits=10,
        decimal_places=2
    )

    reason: str | None = None
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    title: str = Field(
        min_length=1,
        max_length=255
    )

    description: str | None = None

    scheduled_date: date

    start_time: time

    end_time: time

    priority: PlanItemPriority = "medium"

    status: PlanItemStatus = "pending"

    @model_validator(mode="after")
    def validate_schedule(self):

        if (
            self.start_time.tzinfo is not None
            or self.end_time.tzinfo is not None
        ):
            raise ValueError(
                "Schedule times must be local times"
            )

        if self.end_time <= self.start_time:
            raise ValueError(
                "End time must be after start time"
            )

        return self


class StudyPlanItemCreate(StudyPlanItemBase):
    pass


class StudyPlanItemUpdate(BaseModel):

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

    scheduled_date: date | None = None

    start_time: time | None = None

    end_time: time | None = None

    priority: PlanItemPriority | None = None

    status: PlanItemStatus | None = None


class StudyPlanItemStatusUpdate(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )

    status: PlanItemStatus


class StudyPlanItemResponse(StudyPlanItemBase):

    model_config = ConfigDict(
        from_attributes=True
    )

    item_id: int

    plan_id: int

    completed_at: datetime | None = None

    created_at: datetime

    updated_at: datetime


# =====================================
# STUDY PLAN
# =====================================

class StudyPlanBase(BaseModel):
    available_minutes: int | None = Field(
    default=None,
    gt=0
    )

    planner_settings: dict[str, Any] | None = None

    unscheduled_items: list[dict[str, Any]] | None = None

    generated_at: datetime | None = None
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    title: str = Field(
        min_length=1,
        max_length=255
    )

    description: str | None = None

    category: PlanCategory = "mixed"

    plan_type: PlanType

    start_date: date

    end_date: date

    target_study_minutes: int = Field(gt=0)

    generated_by: PlanGenerator = "manual"

    status: PlanStatus = "upcoming"

    @model_validator(mode="after")
    def validate_plan_dates(self):

        if self.end_date < self.start_date:
            raise ValueError(
                "End date cannot be before start date"
            )

        return self


class StudyPlanCreate(StudyPlanBase):

    items: list[StudyPlanItemCreate] = Field(
        default_factory=list
    )

    @model_validator(mode="after")
    def validate_items(self):

        schedules = {}

        for item in self.items:

            if not (
                self.start_date
                <= item.scheduled_date
                <= self.end_date
            ):
                raise ValueError(
                    "Scheduled item is outside plan dates"
                )

            day = item.scheduled_date

            existing_items = schedules.setdefault(
                day,
                []
            )

            for existing in existing_items:

                if (
                    item.start_time < existing.end_time
                    and item.end_time > existing.start_time
                ):
                    raise ValueError(
                        "Study plan items cannot overlap"
                    )

            existing_items.append(item)

        return self


class StudyPlanUpdate(BaseModel):
    available_minutes: int | None = Field(
    default=None,
    gt=0
)

    planner_settings: dict[str, Any] | None = None

    unscheduled_items: list[dict[str, Any]] | None = None

    generated_at: datetime | None = None
    block_type: PlanBlockType | None = None

    category: PlanItemCategory | None = None

    source: str | None = Field(
        default=None,
        max_length=50
    )

    source_id: int | None = Field(
        default=None,
        gt=0
    )

    score: Decimal | None = Field(
        default=None,
        max_digits=10,
        decimal_places=2
    )

    reason: str | None = None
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

    category: PlanCategory | None = None

    plan_type: PlanType | None = None

    start_date: date | None = None

    end_date: date | None = None

    target_study_minutes: int | None = Field(
        default=None,
        gt=0
    )

    status: PlanStatus | None = None


class StudyPlanStatusUpdate(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )

    status: PlanStatus


class StudyPlanResponse(StudyPlanBase):

    model_config = ConfigDict(
        from_attributes=True
    )

    plan_id: int

    user_id: int

    items: list[StudyPlanItemResponse] = Field(
        default_factory=list
    )

    created_at: datetime

    updated_at: datetime