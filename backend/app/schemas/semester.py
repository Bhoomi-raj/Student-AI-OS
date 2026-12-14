from datetime import date
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    model_validator
)


SemesterStatus = Literal[
    "upcoming",
    "ongoing",
    "completed"
]


class SemesterBase(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    semester_number: int = Field(ge=1, le=20)

    academic_year: str = Field(
        min_length=4,
        max_length=20
    )

    start_date: date
    end_date: date

    status: SemesterStatus = "upcoming"

    @model_validator(mode="after")
    def validate_dates(self):

        if self.end_date < self.start_date:
            raise ValueError(
                "End date cannot be before start date"
            )

        return self


class SemesterCreate(SemesterBase):
    pass


class SemesterUpdate(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    semester_number: int | None = Field(
        default=None,
        ge=1,
        le=20
    )

    academic_year: str | None = Field(
        default=None,
        min_length=4,
        max_length=20
    )

    start_date: date | None = None
    end_date: date | None = None
    status: SemesterStatus | None = None


class SemesterResponse(SemesterBase):

    model_config = ConfigDict(
        from_attributes=True
    )

    semester_id: int
    user_id: int