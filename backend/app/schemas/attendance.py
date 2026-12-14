from datetime import date
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field
)


AttendanceStatus = Literal[
    "present",
    "absent",
    "cancelled"
]


class AttendanceBase(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    lecture_date: date

    lecture_number: int = Field(
        default=1,
        gt=0
    )

    status: AttendanceStatus

    remarks: str | None = Field(
        default=None,
        max_length=255
    )


class AttendanceCreate(AttendanceBase):

    subject_id: int = Field(gt=0)


class AttendanceUpdate(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    lecture_date: date | None = None

    lecture_number: int | None = Field(
        default=None,
        gt=0
    )

    status: AttendanceStatus | None = None

    remarks: str | None = Field(
        default=None,
        max_length=255
    )


class AttendanceResponse(AttendanceBase):

    model_config = ConfigDict(
        from_attributes=True
    )

    attendance_id: int
    subject_id: int