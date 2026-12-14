from decimal import Decimal
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field
)


class MarkBase(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    marks_obtained: Decimal = Field(
        ge=0,
        max_digits=6,
        decimal_places=2
    )

    remarks: str | None = None


class MarkCreate(MarkBase):

    exam_id: int = Field(gt=0)


class MarkUpdate(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    marks_obtained: Decimal | None = Field(
        default=None,
        ge=0,
        max_digits=6,
        decimal_places=2
    )

    remarks: str | None = None


class MarkResponse(MarkBase):

    model_config = ConfigDict(
        from_attributes=True
    )

    mark_id: int
    exam_id: int

    subject_id: int
    subject_name: str

    exam_name: str
    total_marks: Decimal
    passing_marks: Decimal | None

    percentage: float

    result: Literal[
        "pass",
        "fail",
        "not_configured"
    ]