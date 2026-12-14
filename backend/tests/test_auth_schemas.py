
import pytest

from pydantic import ValidationError

from app.schemas.auth import (
    RegisterRequest,
    LoginRequest,
    TokenResponse,
    TokenPayload,
    RefreshTokenRequest,
    ChangePasswordRequest
)


def test_valid_login():

    login = LoginRequest(
        email="student@example.com",
        password="Student@123"
    )

    assert login.email == "student@example.com"


def test_invalid_email():

    with pytest.raises(ValidationError):

        LoginRequest(
            email="invalid-email",
            password="Student@123"
        )


def test_empty_password():

    with pytest.raises(ValidationError):

        LoginRequest(
            email="student@example.com",
            password=""
        )


def test_token_response():

    token = TokenResponse(
        access_token="sample-access-token",
        user={
            "user_id": 1,
            "email": "student@example.com",
            "is_active": True,
            "created_at": "2026-12-14T10:00:00",
            "updated_at": "2026-12-14T10:00:00",
            "profile": None
        }
    )

    assert token.token_type == "bearer"
    assert token.user.user_id == 1
    assert token.access_token == "sample-access-token"
def valid_registration_data():

    return {
        "email": "student@example.com",
        "password": "Student@123",
        "full_name": "Demo Student",
        "college_name": "NIET",
        "degree": "B.Tech",
        "branch": "Computer Science",
        "current_semester": 4,
        "graduation_year": 2029
    }


def test_valid_registration():

    data = RegisterRequest(
        **valid_registration_data()
    )

    assert data.full_name == "Demo Student"
    assert data.current_semester == 4


def test_invalid_registration_semester():

    data = valid_registration_data()

    data["current_semester"] = 0

    with pytest.raises(ValidationError):

        RegisterRequest(**data)


def test_short_registration_password():

    data = valid_registration_data()

    data["password"] = "123"

    with pytest.raises(ValidationError):

        RegisterRequest(**data)    

def test_invalid_token_type():

    with pytest.raises(ValidationError):

        TokenPayload(
            sub="1",
            token_type="invalid",
            exp=2000000000,
            iat=1999999100,
            jti="sample-id"
        )


def test_empty_refresh_token():

    with pytest.raises(ValidationError):

        RefreshTokenRequest(refresh_token="")


def test_valid_password_change():

    request = ChangePasswordRequest(
        current_password="OldPassword@123",
        new_password="NewPassword@123",
        confirm_password="NewPassword@123"
    )

    assert (
        request.new_password.get_secret_value()
        == "NewPassword@123"
    )


def test_password_mismatch():

    with pytest.raises(ValidationError):

        ChangePasswordRequest(
            current_password="OldPassword@123",
            new_password="NewPassword@123",
            confirm_password="WrongPassword@123"
        )


def test_same_password():

    with pytest.raises(ValidationError):

        ChangePasswordRequest(
            current_password="Password@123",
            new_password="Password@123",
            confirm_password="Password@123"
        )


def test_short_new_password():

    with pytest.raises(ValidationError):

        ChangePasswordRequest(
            current_password="OldPassword@123",
            new_password="123",
            confirm_password="123"
        )
