
import pytest

from pydantic import ValidationError

from app.schemas.user import (
    UserCreate,
    StudentProfileUpdate
)


def valid_user_data():

    return {
        "email": "student@example.com",
        "password": "Student@123",
        "profile": {
            "full_name": "Demo Student",
            "college_name": "NIET",
            "degree": "B.Tech",
            "branch": "Computer Science",
            "current_semester": 4,
            "graduation_year": 2029
        }
    }


def test_valid_user():

    user = UserCreate(**valid_user_data())

    assert user.email == "student@example.com"
    assert user.profile.current_semester == 4


def test_invalid_email():

    data = valid_user_data()
    data["email"] = "invalid-email"

    with pytest.raises(ValidationError):
        UserCreate(**data)


def test_short_password():

    data = valid_user_data()
    data["password"] = "123"

    with pytest.raises(ValidationError):
        UserCreate(**data)


def test_invalid_semester():

    data = valid_user_data()
    data["profile"]["current_semester"] = 0

    with pytest.raises(ValidationError):
        UserCreate(**data)


def test_profile_update():

    profile = StudentProfileUpdate(
        current_semester=5
    )

    assert profile.model_dump(
        exclude_unset=True
    ) == {"current_semester": 5}


def test_null_profile_field():

    with pytest.raises(ValidationError):
        StudentProfileUpdate(full_name=None)


def test_unexpected_field():

    data = valid_user_data()
    data["is_active"] = True

    with pytest.raises(ValidationError):
        UserCreate(**data)
