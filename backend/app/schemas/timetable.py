from datetime import time
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    model_validator
)


DayOfWeek = Literal[
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday"
]


LectureType = Literal[
    "theory",
    "practical",
    "tutorial"
]


class TimetableBase(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    day_of_week: DayOfWeek

    start_time: time
    end_time: time

    room_number: str | None = Field(
        default=None,
        max_length=50
    )

    lecture_type: LectureType = "theory"

    @model_validator(mode="after")
    def validate_time_range(self):

        if (
            self.start_time.tzinfo is not None
            or self.end_time.tzinfo is not None
        ):
            raise ValueError(
                "Use local time without timezone"
            )

        if self.end_time <= self.start_time:

            raise ValueError(
                "End time must be after start time"
            )

        return self


class TimetableCreate(TimetableBase):

    subject_id: int = Field(gt=0)


class TimetableUpdate(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    day_of_week: DayOfWeek | None = None

    start_time: time | None = None
    end_time: time | None = None

    room_number: str | None = Field(
        default=None,
        max_length=50
    )

    lecture_type: LectureType | None = None


class TimetableResponse(TimetableBase):

    model_config = ConfigDict(
        from_attributes=True
    )

    timetable_id: int
    subject_id: int