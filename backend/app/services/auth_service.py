from fastapi import HTTPException, status

from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from app.core.security import (
    hash_password,
    verify_password,
    create_access_token
)

from app.repositories.user_repository import (
    get_user_by_email,
    create_user
)

from app.schemas.auth import (
    RegisterRequest,
    LoginRequest,
    TokenResponse
)

from app.schemas.user import UserResponse


DUMMY_PASSWORD_HASH = hash_password(
    "dummy-password-not-used-for-login"
)


def register_student(
    db: Session,
    data: RegisterRequest
) -> TokenResponse:

    existing_user = get_user_by_email(
        db,
        data.email
    )

    if existing_user:

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email is already registered"
        )

    try:

        user = create_user(
            db=db,
            email=data.email,
            password_hash=hash_password(data.password),
            full_name=data.full_name,
            college_name=data.college_name,
            degree=data.degree,
            branch=data.branch,
            current_semester=data.current_semester,
            graduation_year=data.graduation_year
        )

        response = TokenResponse(
            access_token=create_access_token(user.user_id),
            user=UserResponse.model_validate(user)
        )

        db.commit()

        return response

    except IntegrityError:

        db.rollback()

        if get_user_by_email(db, data.email):

            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email is already registered"
            )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to create account"
        )

    except SQLAlchemyError:

        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to create account"
        )


def login_student(
    db: Session,
    data: LoginRequest
) -> TokenResponse:

    user = get_user_by_email(
        db,
        data.email
    )

    stored_hash = (
        user.password_hash
        if user
        else DUMMY_PASSWORD_HASH
    )

    valid_password = verify_password(
        data.password,
        stored_hash
    )

    if user is None or not valid_password:

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"}
        )

    if not user.is_active:

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive"
        )

    return TokenResponse(
        access_token=create_access_token(user.user_id),
        user=UserResponse.model_validate(user)
    )