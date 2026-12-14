from app.services import productivity_service
from fastapi import (
    APIRouter,
    Depends,
    Response,
    status
)
from datetime import date, datetime, time, timedelta
from sqlalchemy.orm import Session

from app.database.session import get_db

from app.dependencies.auth import get_current_user

from app.models.user import User

from app.schemas.reminder import (
    ReminderCreate,
    ReminderUpdate,
    ReminderResponse,
    ReminderStatus,
    ReminderType,
    ReminderStatusUpdate,
    ReminderSnooze
)

from app.services import productivity_service as service


router = APIRouter(
    prefix="/reminders",
    tags=["Reminders"]
)


# ==========================================
# GET ALL REMINDERS
# ==========================================

@router.get(
    "",
    response_model=list[ReminderResponse]
)
def list_reminders(
    status: ReminderStatus | None = None,
    reminder_type: ReminderType | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.list_reminders(
        db,
        current_user.user_id,
        status=status,
        reminder_type=reminder_type
    )


# ==========================================
# GET DUE REMINDERS
# ==========================================

@router.get(
    "/due",
    response_model=list[ReminderResponse]
)
def list_due_reminders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.list_due_reminders(
        db,
        current_user.user_id
    )


# ==========================================
# GET SINGLE REMINDER
# ==========================================

@router.get(
    "/{reminder_id}",
    response_model=ReminderResponse
)
def get_reminder(
    reminder_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_reminder(
        db,
        current_user.user_id,
        reminder_id
    )


# ==========================================
# CREATE REMINDER
# ==========================================

@router.post(
    "",
    response_model=ReminderResponse,
    status_code=status.HTTP_201_CREATED
)
def create_reminder(
    data: ReminderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.create_reminder(
        db,
        current_user.user_id,
        data
    )


# ==========================================
# UPDATE REMINDER
# ==========================================

@router.patch(
    "/{reminder_id}",
    response_model=ReminderResponse
)
def update_reminder(
    reminder_id: int,
    data: ReminderUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.update_reminder(
        db,
        current_user.user_id,
        reminder_id,
        data
    )


# ==========================================
# UPDATE REMINDER STATUS
# ==========================================

@router.patch(
    "/{reminder_id}/status",
    response_model=ReminderResponse
)
def update_reminder_status(
    reminder_id: int,
    data: ReminderStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.update_reminder_status(
        db,
        current_user.user_id,
        reminder_id,
        data.status
    )


# ==========================================
# DELETE REMINDER
# ==========================================

@router.delete(
    "/{reminder_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_reminder(
    reminder_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    service.delete_reminder(
        db,
        current_user.user_id,
        reminder_id
    )

    return Response(
        status_code=status.HTTP_204_NO_CONTENT
    )
@router.post(
    "/{reminder_id}/snooze",
    response_model=ReminderResponse
)
def snooze_reminder(
    reminder_id: int,
    data: ReminderSnooze,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return productivity_service.snooze_reminder(
        db,
        current_user.user_id,
        reminder_id,
        data
    )