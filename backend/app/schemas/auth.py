
from typing import Literal

from pydantic import (
    EmailStr,
    Field,
    SecretStr,
    model_validator
)

from app.schemas.common import RequestSchema, BaseSchema
from app.schemas.user import UserResponse


# ==========================================
# REGISTER REQUEST
# ==========================================

class RegisterRequest(RequestSchema):

    email: EmailStr

    password: str = Field(
        min_length=8,
        max_length=128,
        repr=False
    )

    full_name: str = Field(
        min_length=2,
        max_length=255
    )

    college_name: str = Field(
        min_length=1,
        max_length=255
    )

    degree: str = Field(
        min_length=1,
        max_length=100
    )

    branch: str = Field(
        min_length=1,
        max_length=100
    )

    current_semester: int = Field(
        ge=1,
        le=20
    )

    graduation_year: int = Field(
        ge=1900,
        le=2100
    )


# ==========================================
# LOGIN REQUEST
# ==========================================

class LoginRequest(RequestSchema):

    email: EmailStr

    password: str = Field(
        min_length=1,
        max_length=128,
        repr=False
    )


# ==========================================
# TOKEN RESPONSE
# ==========================================

class TokenResponse(BaseSchema):

    access_token: str

    token_type: Literal["bearer"] = "bearer"

    user: UserResponse


# ==========================================
# REFRESH TOKEN REQUEST
# FUTURE IMPLEMENTATION
# ==========================================

class RefreshTokenRequest(RequestSchema):

    refresh_token: SecretStr = Field(
        min_length=1
    )


# ==========================================
# JWT PAYLOAD
# FUTURE IMPLEMENTATION
# ==========================================

class TokenPayload(BaseSchema):

    sub: str

    token_type: Literal["access", "refresh"]

    exp: int

    iat: int

    jti: str


# ==========================================
# CHANGE PASSWORD REQUEST
# ==========================================

class ChangePasswordRequest(RequestSchema):

    current_password: SecretStr = Field(
        min_length=1,
        max_length=128
    )

    new_password: SecretStr = Field(
        min_length=8,
        max_length=128
    )

    confirm_password: SecretStr = Field(
        min_length=8,
        max_length=128
    )

    @model_validator(mode="after")
    def validate_passwords(self):

        current = self.current_password.get_secret_value()

        new = self.new_password.get_secret_value()

        confirm = self.confirm_password.get_secret_value()

        if new != confirm:
            raise ValueError("Passwords do not match")

        if current == new:
            raise ValueError(
                "New password must differ from current password"
            )

        return self
