from datetime import datetime
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    model_validator
)


SessionCategory = Literal[
    "academic",
    "career",
    "personal",
    "other",
    "dsa",
    "skills"
]

SessionType = Literal[
    "normal",
    "pomodoro",
    "deep_work"
]

SessionStatus = Literal[
    "ongoing",
    "completed",
    "cancelled"
]


class StudySessionBase(BaseModel):
    task_id: int | None = Field(default=None, gt=0)

    focus_session_id: str | None = Field(
        default=None,
        min_length=36,
        max_length=36
    )

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    title: str = Field(
        min_length=1,
        max_length=255
    )

    category: SessionCategory = "academic"

    session_type: SessionType = "normal"

    start_time: datetime

    end_time: datetime | None = None

    break_minutes: int = Field(
        default=0,
        ge=0
    )

    focus_rating: int | None = Field(
        default=None,
        ge=1,
        le=5
    )

    status: SessionStatus = "ongoing"

    notes: str | None = None

    @model_validator(mode="after")
    def validate_session(self):

        if self.start_time.tzinfo is not None:
            raise ValueError(
                "Start time must be a local datetime"
            )

        if self.end_time is not None:

            if self.end_time.tzinfo is not None:
                raise ValueError(
                    "End time must be a local datetime"
                )

            if self.end_time <= self.start_time:
                raise ValueError(
                    "End time must be after start time"
                )

            duration = (
                self.end_time - self.start_time
            ).total_seconds() / 60

            if self.break_minutes >= duration:
                raise ValueError(
                    "Break duration must be less than session duration"
                )

        if (
            self.status == "completed"
            and self.end_time is None
        ):
            raise ValueError(
                "Completed sessions require an end time"
            )

        return self


class StudySessionCreate(StudySessionBase):
    pass


class StudySessionUpdate(BaseModel):
    task_id: int | None = Field(default=None, gt=0)
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    title: str | None = Field(
        default=None,
        min_length=1,
        max_length=255
    )

    category: SessionCategory | None = None

    session_type: SessionType | None = None

    start_time: datetime | None = None

    end_time: datetime | None = None

    break_minutes: int | None = Field(
        default=None,
        ge=0
    )

    focus_rating: int | None = Field(
        default=None,
        ge=1,
        le=5
    )

    status: SessionStatus | None = None

    notes: str | None = None


class StudySessionComplete(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )

    end_time: datetime

    break_minutes: int = Field(
        default=0,
        ge=0
    )

    focus_rating: int | None = Field(
        default=None,
        ge=1,
        le=5
    )

    notes: str | None = None


class StudySessionResponse(StudySessionBase):

    model_config = ConfigDict(
        from_attributes=True
    )

    session_id: int

    user_id: int

    duration_minutes: int = Field(
        default=0,
        ge=0
    )

    created_at: datetime

    updated_at: datetime