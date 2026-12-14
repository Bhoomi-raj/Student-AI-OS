from datetime import date, time
from decimal import Decimal
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    model_validator
)


ExamType = Literal[
    "quiz",
    "internal",
    "mid_sem",
    "end_sem",
    "practical",
    "other"
]


class ExamBase(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    exam_name: str = Field(
        min_length=1,
        max_length=255
    )

    exam_type: ExamType

    exam_date: date

    start_time: time | None = None
    end_time: time | None = None

    total_marks: Decimal = Field(
        gt=0,
        max_digits=6,
        decimal_places=2
    )

    passing_marks: Decimal | None = Field(
        default=None,
        ge=0,
        max_digits=6,
        decimal_places=2
    )

    syllabus: str | None = None

    room_number: str | None = Field(
        default=None,
        max_length=50
    )

    @model_validator(mode="after")
    def validate_exam(self):

        if (
            self.passing_marks is not None
            and self.passing_marks > self.total_marks
        ):
            raise ValueError(
                "Passing marks cannot exceed total marks"
            )

        for value in (self.start_time, self.end_time):
            if value is not None and value.tzinfo is not None:
                raise ValueError(
                    "Use local time without timezone"
                )

        if (
            self.start_time is not None
            and self.end_time is not None
            and self.end_time <= self.start_time
        ):
            raise ValueError(
                "End time must be after start time"
            )

        return self


class ExamCreate(ExamBase):

    subject_id: int = Field(gt=0)


class ExamUpdate(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    exam_name: str | None = Field(
        default=None,
        min_length=1,
        max_length=255
    )

    exam_type: ExamType | None = None
    exam_date: date | None = None

    start_time: time | None = None
    end_time: time | None = None

    total_marks: Decimal | None = Field(
        default=None,
        gt=0,
        max_digits=6,
        decimal_places=2
    )

    passing_marks: Decimal | None = Field(
        default=None,
        ge=0,
        max_digits=6,
        decimal_places=2
    )

    syllabus: str | None = None

    room_number: str | None = Field(
        default=None,
        max_length=50
    )


class ExamResponse(ExamBase):

    model_config = ConfigDict(
        from_attributes=True
    )

    exam_id: int
    subject_id: int