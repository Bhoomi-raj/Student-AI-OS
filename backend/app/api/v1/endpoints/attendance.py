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

from app.schemas.attendance import (
    AttendanceCreate,
    AttendanceUpdate,
    AttendanceResponse
)

from app.services import academic_service as service


router = APIRouter(
    prefix="/attendance",
    tags=["Attendance"]
)


@router.get(
    "",
    response_model=list[AttendanceResponse]
)
def get_attendance(
    semester_id: int = Query(gt=0),
    subject_id: int | None = Query(
        default=None,
        gt=0
    ),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.list_attendance(
        db,
        user.user_id,
        semester_id,
        subject_id
    )


@router.get(
    "/{attendance_id}",
    response_model=AttendanceResponse
)
def get_attendance_record(
    attendance_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.require_attendance(
        db,
        attendance_id,
        user.user_id
    )


@router.post(
    "",
    response_model=AttendanceResponse,
    status_code=status.HTTP_201_CREATED
)
def create_attendance(
    data: AttendanceCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.create_attendance(
        db,
        user.user_id,
        data
    )


@router.patch(
    "/{attendance_id}",
    response_model=AttendanceResponse
)
def update_attendance(
    attendance_id: int,
    data: AttendanceUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.update_attendance(
        db,
        user.user_id,
        attendance_id,
        data
    )


@router.delete(
    "/{attendance_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_attendance(
    attendance_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    service.delete_attendance(
        db,
        user.user_id,
        attendance_id
    )

    return Response(status_code=204)