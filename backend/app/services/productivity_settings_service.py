
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.repositories import productivity_repository as repository

from app.schemas.productivity_settings import (
    ProductivitySettingsCreate,
    ProductivitySettingsUpdate,
    ProductivitySettingsResponse
)

from app.services.productivity_service import (
    execute_transaction,
    reject_null_fields
)


def get_or_create_settings(
    db: Session,
    user_id: int
):

    settings = repository.get_productivity_settings(
        db,
        user_id
    )

    if settings is None:

        payload = ProductivitySettingsCreate().model_dump()

        settings = repository.create_productivity_settings(
            db,
            user_id,
            payload
        )

    return settings


def get_productivity_settings(
    db: Session,
    user_id: int
):

    def operation():

        settings = get_or_create_settings(
            db,
            user_id
        )

        return ProductivitySettingsResponse.model_validate(
            settings
        )

    return execute_transaction(
        db,
        operation
    )


def update_productivity_settings(
    db: Session,
    user_id: int,
    data: ProductivitySettingsUpdate
):

    def operation():

        settings = get_or_create_settings(
            db,
            user_id
        )

        updates = data.model_dump(
            exclude_unset=True
        )

        reject_null_fields(
            updates,
            {
                "daily_study_goal",
                "weekly_study_goal",
                "focus_duration",
                "short_break_duration",
                "long_break_duration",
                "sessions_before_long_break"
            }
        )

        if updates:

            settings = repository.update_record(
                db,
                settings,
                updates
            )

            db.refresh(settings)

        return ProductivitySettingsResponse.model_validate(
            settings
        )

    return execute_transaction(
        db,
        operation
    )


def reset_productivity_settings(
    db: Session,
    user_id: int
):

    def operation():

        settings = get_or_create_settings(
            db,
            user_id
        )

        defaults = ProductivitySettingsCreate().model_dump()

        settings = repository.update_record(
            db,
            settings,
            defaults
        )

        db.refresh(settings)

        return ProductivitySettingsResponse.model_validate(
            settings
        )

    return execute_transaction(
        db,
        operation
    )
