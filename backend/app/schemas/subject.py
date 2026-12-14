from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field
)


SubjectType = Literal[
    "theory",
    "practical",
    "both"
]


class SubjectBase(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    subject_name: str = Field(
        min_length=1,
        max_length=255
    )

    subject_code: str = Field(
        min_length=1,
        max_length=50
    )

    credits: int = Field(ge=0)

    subject_type: SubjectType = "theory"

    teacher_name: str | None = Field(
        default=None,
        max_length=255
    )

    description: str | None = None


class SubjectCreate(SubjectBase):

    semester_id: int = Field(gt=0)


class SubjectUpdate(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    subject_name: str | None = Field(
        default=None,
        min_length=1,
        max_length=255
    )

    subject_code: str | None = Field(
        default=None,
        min_length=1,
        max_length=50
    )

    credits: int | None = Field(
        default=None,
        ge=0
    )

    subject_type: SubjectType | None = None

    teacher_name: str | None = Field(
        default=None,
        max_length=255
    )

    description: str | None = None


class SubjectResponse(SubjectBase):

    model_config = ConfigDict(
        from_attributes=True
    )

    subject_id: int
    semester_id: int

    total_classes: int = 0
    attended_classes: int = 0