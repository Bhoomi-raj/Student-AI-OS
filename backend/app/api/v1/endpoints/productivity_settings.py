
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User

from app.schemas.productivity_settings import (
    ProductivitySettingsUpdate,
    ProductivitySettingsResponse
)

from app.services import productivity_settings_service


router = APIRouter(
    prefix="/productivity/settings",
    tags=["Productivity Settings"]
)


@router.get(
    "",
    response_model=ProductivitySettingsResponse
)
def get_settings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return productivity_settings_service.get_productivity_settings(
        db,
        current_user.user_id
    )


@router.patch(
    "",
    response_model=ProductivitySettingsResponse
)
def update_settings(
    data: ProductivitySettingsUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return productivity_settings_service.update_productivity_settings(
        db,
        current_user.user_id,
        data
    )


@router.post(
    "/reset",
    response_model=ProductivitySettingsResponse
)
def reset_settings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return productivity_settings_service.reset_productivity_settings(
        db,
        current_user.user_id
    )
