from datetime import date, datetime, time, timedelta

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Response,
    status
)

from sqlalchemy.orm import Session

from app.database.session import get_db

from app.dependencies.auth import get_current_user

from app.models.user import User

from app.schemas.study_session import (
    StudySessionCreate,
    StudySessionUpdate,
    StudySessionComplete,
    StudySessionResponse,
    SessionCategory,
    SessionType,
    SessionStatus
)

from app.services import productivity_service as service


router = APIRouter(
    prefix="/study-sessions",
    tags=["Study Sessions"]
)


# ==========================================
# GET ALL STUDY SESSIONS
# ==========================================

@router.get(
    "",
    response_model=list[StudySessionResponse]
)
def list_study_sessions(
    category: SessionCategory | None = None,
    session_type: SessionType | None = None,
    session_status: SessionStatus | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if (
        start_date is not None
        and end_date is not None
        and end_date < start_date
    ):

        raise HTTPException(
            status_code=422,
            detail="Invalid date range"
        )

    start_boundary = (
        datetime.combine(start_date, time.min)
        if start_date is not None
        else None
    )

    end_boundary = (
        datetime.combine(
            end_date + timedelta(days=1),
            time.min
        )
        if end_date is not None
        and end_date != date.max
        else None
    )

    return service.list_study_sessions(
        db,
        current_user.user_id,
        category=category,
        session_type=session_type,
        status=session_status,
        start_date=start_boundary,
        end_date=end_boundary
    )


# ==========================================
# GET ONGOING SESSION
# ==========================================

@router.get(
    "/ongoing",
    response_model=StudySessionResponse | None
)
def get_ongoing_session(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_ongoing_study_session(
        db,
        current_user.user_id
    )


# ==========================================
# GET SINGLE SESSION
# ==========================================

@router.get(
    "/{session_id}",
    response_model=StudySessionResponse
)
def get_study_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_study_session(
        db,
        current_user.user_id,
        session_id
    )


# ==========================================
# CREATE STUDY SESSION
# ==========================================

@router.post(
    "",
    response_model=StudySessionResponse,
    status_code=status.HTTP_201_CREATED
)
def create_study_session(
    data: StudySessionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.create_study_session(
        db,
        current_user.user_id,
        data
    )


# ==========================================
# UPDATE STUDY SESSION
# ==========================================

@router.patch(
    "/{session_id}",
    response_model=StudySessionResponse
)
def update_study_session(
    session_id: int,
    data: StudySessionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.update_study_session(
        db,
        current_user.user_id,
        session_id,
        data
    )


# ==========================================
# COMPLETE STUDY SESSION
# ==========================================

@router.post(
    "/{session_id}/complete",
    response_model=StudySessionResponse
)
def complete_study_session(
    session_id: int,
    data: StudySessionComplete,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.complete_study_session(
        db,
        current_user.user_id,
        session_id,
        data
    )


# ==========================================
# CANCEL STUDY SESSION
# ==========================================

@router.post(
    "/{session_id}/cancel",
    response_model=StudySessionResponse
)
def cancel_study_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.cancel_study_session(
        db,
        current_user.user_id,
        session_id
    )


# ==========================================
# DELETE STUDY SESSION
# ==========================================

@router.delete(
    "/{session_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_study_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    service.delete_study_session(
        db,
        current_user.user_id,
        session_id
    )

    return Response(
        status_code=status.HTTP_204_NO_CONTENT
    )