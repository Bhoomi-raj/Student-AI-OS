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

from app.schemas.timetable import (
    TimetableCreate,
    TimetableUpdate,
    TimetableResponse
)

from app.services import academic_service as service


router = APIRouter(
    prefix="/timetable",
    tags=["Timetable"]
)


@router.get(
    "",
    response_model=list[TimetableResponse]
)
def get_timetable(
    semester_id: int = Query(gt=0),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.list_timetable(
        db,
        user.user_id,
        semester_id
    )


@router.get(
    "/{timetable_id}",
    response_model=TimetableResponse
)
def get_timetable_entry(
    timetable_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.require_timetable_entry(
        db,
        timetable_id,
        user.user_id
    )


@router.post(
    "",
    response_model=TimetableResponse,
    status_code=status.HTTP_201_CREATED
)
def create_timetable_entry(
    data: TimetableCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.create_timetable_entry(
        db,
        user.user_id,
        data
    )


@router.patch(
    "/{timetable_id}",
    response_model=TimetableResponse
)
def update_timetable_entry(
    timetable_id: int,
    data: TimetableUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.update_timetable_entry(
        db,
        user.user_id,
        timetable_id,
        data
    )


@router.delete(
    "/{timetable_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_timetable_entry(
    timetable_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    service.delete_timetable_entry(
        db,
        user.user_id,
        timetable_id
    )

    return Response(status_code=204)