from datetime import date, datetime
from decimal import Decimal
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    model_validator
)


AssignmentPriority = Literal[
    "low",
    "medium",
    "high"
]

AssignmentStatus = Literal[
    "pending",
    "in_progress",
    "completed",
    "submitted"
]


class AssignmentBase(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    title: str = Field(
        min_length=1,
        max_length=255
    )

    description: str | None = None

    assigned_date: date
    deadline: datetime

    priority: AssignmentPriority = "medium"

    status: AssignmentStatus = "pending"

    submitted_at: datetime | None = None

    total_marks: Decimal | None = Field(
        default=None,
        gt=0,
        max_digits=6,
        decimal_places=2
    )

    marks_obtained: Decimal | None = Field(
        default=None,
        ge=0,
        max_digits=6,
        decimal_places=2
    )

    @model_validator(mode="after")
    def validate_assignment(self):

        if self.deadline.date() < self.assigned_date:
            raise ValueError(
                "Deadline cannot precede assigned date"
            )

        for value in (self.deadline, self.submitted_at):

            if value is not None and value.tzinfo is not None:
                raise ValueError(
                    "Use local datetime without timezone"
                )

        if self.marks_obtained is not None:

            if self.total_marks is None:
                raise ValueError(
                    "Total marks must be provided"
                )

            if self.marks_obtained > self.total_marks:
                raise ValueError(
                    "Obtained marks cannot exceed total marks"
                )

        if self.submitted_at is not None:

            if self.submitted_at.date() < self.assigned_date:
                raise ValueError(
                    "Submission cannot precede assigned date"
                )

            if self.status != "submitted":
                raise ValueError(
                    "Submission date requires submitted status"
                )

        return self


class AssignmentCreate(AssignmentBase):

    subject_id: int = Field(gt=0)


class AssignmentUpdate(BaseModel):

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

    assigned_date: date | None = None
    deadline: datetime | None = None

    priority: AssignmentPriority | None = None
    status: AssignmentStatus | None = None

    submitted_at: datetime | None = None

    total_marks: Decimal | None = Field(
        default=None,
        gt=0,
        max_digits=6,
        decimal_places=2
    )

    marks_obtained: Decimal | None = Field(
        default=None,
        ge=0,
        max_digits=6,
        decimal_places=2
    )


class AssignmentStatusUpdate(BaseModel):

    status: AssignmentStatus


class AssignmentResponse(AssignmentBase):

    model_config = ConfigDict(
        from_attributes=True
    )

    assignment_id: int
    subject_id: int

    is_overdue: bool = False