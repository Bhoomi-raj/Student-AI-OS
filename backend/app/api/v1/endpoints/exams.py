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

from app.schemas.exam import (
    ExamCreate,
    ExamUpdate,
    ExamResponse
)

from app.services import academic_service as service


router = APIRouter(
    prefix="/exams",
    tags=["Exams"]
)


@router.get(
    "",
    response_model=list[ExamResponse]
)
def get_exams(
    semester_id: int = Query(gt=0),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.list_exams(
        db,
        user.user_id,
        semester_id
    )


@router.get(
    "/{exam_id}",
    response_model=ExamResponse
)
def get_exam(
    exam_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.require_exam(
        db,
        exam_id,
        user.user_id
    )


@router.post(
    "",
    response_model=ExamResponse,
    status_code=status.HTTP_201_CREATED
)
def create_exam(
    data: ExamCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.create_exam(
        db,
        user.user_id,
        data
    )


@router.patch(
    "/{exam_id}",
    response_model=ExamResponse
)
def update_exam(
    exam_id: int,
    data: ExamUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.update_exam(
        db,
        user.user_id,
        exam_id,
        data
    )


@router.delete(
    "/{exam_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_exam(
    exam_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    service.delete_exam(
        db,
        user.user_id,
        exam_id
    )

    return Response(status_code=204)