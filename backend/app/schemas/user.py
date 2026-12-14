
from datetime import datetime

from pydantic import (
    EmailStr,
    Field,
    SecretStr,
    ConfigDict,
    model_validator
)

from app.schemas.common import BaseSchema, RequestSchema


# ==========================================
# STUDENT PROFILE BASE
# ==========================================

class StudentProfileBase(RequestSchema):

    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid"
    )

    full_name: str = Field(min_length=2, max_length=255)

    college_name: str = Field(min_length=1, max_length=255)

    degree: str = Field(min_length=1, max_length=100)

    branch: str = Field(min_length=1, max_length=100)

    current_semester: int = Field(ge=1, le=20)

    graduation_year: int = Field(ge=1900, le=2100)


# ==========================================
# STUDENT PROFILE CREATE
# ==========================================

class StudentProfileCreate(StudentProfileBase):

    pass


# ==========================================
# STUDENT PROFILE UPDATE
# ==========================================

class StudentProfileUpdate(RequestSchema):

    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid"
    )

    full_name: str | None = Field(
        default=None,
        min_length=2,
        max_length=255
    )

    college_name: str | None = Field(
        default=None,
        min_length=1,
        max_length=255
    )

    degree: str | None = Field(
        default=None,
        min_length=1,
        max_length=100
    )

    branch: str | None = Field(
        default=None,
        min_length=1,
        max_length=100
    )

    current_semester: int | None = Field(
        default=None,
        ge=1,
        le=20
    )

    graduation_year: int | None = Field(
        default=None,
        ge=1900,
        le=2100
    )

    @model_validator(mode="before")
    @classmethod
    def reject_null_fields(cls, data):

        if isinstance(data, dict):

            for field, value in data.items():

                if value is None:
                    raise ValueError(
                        f"{field} cannot be null"
                    )

        return data


# ==========================================
# STUDENT PROFILE RESPONSE
# ==========================================

class StudentProfileResponse(BaseSchema):

    profile_id: int

    user_id: int

    full_name: str

    college_name: str

    degree: str

    branch: str

    current_semester: int

    graduation_year: int

    created_at: datetime

    updated_at: datetime


# ==========================================
# USER REGISTRATION
# ==========================================

class UserCreate(RequestSchema):

    email: EmailStr

    password: SecretStr = Field(
        min_length=8,
        max_length=128
    )

    profile: StudentProfileCreate


# ==========================================
# USER RESPONSE
# ==========================================

class UserResponse(BaseSchema):

    user_id: int

    email: EmailStr

    is_active: bool

    created_at: datetime

    updated_at: datetime

    profile: StudentProfileResponse | None = None
