from fastapi import (
    APIRouter,
    Depends,
    Response,
    status
)

from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User

from app.schemas.semester import (
    SemesterCreate,
    SemesterUpdate,
    SemesterResponse
)

from app.services import academic_service as service


router = APIRouter(
    prefix="/semesters",
    tags=["Semesters"]
)


@router.get(
    "",
    response_model=list[SemesterResponse]
)
def get_semesters(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.list_semesters(
        db, user.user_id
    )


@router.get(
    "/{semester_id}",
    response_model=SemesterResponse
)
def get_semester(
    semester_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.require_semester(
        db, semester_id, user.user_id
    )


@router.post(
    "",
    response_model=SemesterResponse,
    status_code=status.HTTP_201_CREATED
)
def create_semester(
    data: SemesterCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.create_semester(
        db, user.user_id, data
    )


@router.patch(
    "/{semester_id}",
    response_model=SemesterResponse
)
def update_semester(
    semester_id: int,
    data: SemesterUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.update_semester(
        db, user.user_id, semester_id, data
    )


@router.post(
    "/{semester_id}/activate",
    response_model=SemesterResponse
)
def activate_semester(
    semester_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.activate_semester(
        db, user.user_id, semester_id
    )


@router.post(
    "/{semester_id}/finalize",
    response_model=SemesterResponse
)
def finalize_semester(
    semester_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.finalize_semester(
        db, user.user_id, semester_id
    )


@router.delete(
    "/{semester_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_semester(
    semester_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    service.delete_semester(
        db, user.user_id, semester_id
    )

    return Response(status_code=204)