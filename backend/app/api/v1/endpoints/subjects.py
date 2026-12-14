from fastapi import (
    APIRouter,
    Depends,
    Query,
    Response,
    status
)

from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User

from app.schemas.subject import (
    SubjectCreate,
    SubjectUpdate,
    SubjectResponse
)

from app.services import academic_service as service


router = APIRouter(
    prefix="/subjects",
    tags=["Subjects"]
)


@router.get(
    "",
    response_model=list[SubjectResponse]
)
def get_subjects(
    semester_id: int = Query(gt=0),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.list_subjects(
        db, user.user_id, semester_id
    )


@router.get(
    "/{subject_id}",
    response_model=SubjectResponse
)
def get_subject(
    subject_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.get_subject(
        db, user.user_id, subject_id
    )


@router.post(
    "",
    response_model=SubjectResponse,
    status_code=status.HTTP_201_CREATED
)
def create_subject(
    data: SubjectCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.create_subject(
        db, user.user_id, data
    )


@router.patch(
    "/{subject_id}",
    response_model=SubjectResponse
)
def update_subject(
    subject_id: int,
    data: SubjectUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.update_subject(
        db, user.user_id, subject_id, data
    )


@router.delete(
    "/{subject_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_subject(
    subject_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    service.delete_subject(
        db, user.user_id, subject_id
    )

    return Response(status_code=204)