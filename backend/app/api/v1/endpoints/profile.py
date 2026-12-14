from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status
)

from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from app.database.session import get_db
from app.dependencies.auth import get_current_user

from app.models.user import User

from app.schemas.user import (
    StudentProfileResponse,
    StudentProfileUpdate
)

from app.repositories.user_repository import (
    get_student_profile,
    update_student_profile
)


router = APIRouter(
    prefix="/profile",
    tags=["Student Profile"]
)


@router.get(
    "",
    response_model=StudentProfileResponse
)
def get_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    profile = get_student_profile(
        db,
        current_user.user_id
    )

    if profile is None:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student profile not found"
        )

    return profile


@router.patch(
    "",
    response_model=StudentProfileResponse
)
def update_profile(
    data: StudentProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    profile = get_student_profile(
        db,
        current_user.user_id
    )

    if profile is None:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student profile not found"
        )

    updates = data.model_dump(
        exclude_unset=True,
        exclude_none=True
    )

    try:

        updated_profile = update_student_profile(
            db,
            profile,
            updates
        )

        db.commit()

        return updated_profile

    except SQLAlchemyError:

        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to update student profile"
        )