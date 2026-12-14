from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class ProductivitySettingsBase(BaseModel):

    model_config = ConfigDict(extra="forbid")

    daily_study_goal: int = Field(
        default=360, ge=1, le=1440
    )

    weekly_study_goal: int = Field(
        default=1800, ge=1, le=10080
    )

    focus_duration: int = Field(
        default=25, ge=1, le=120
    )

    short_break_duration: int = Field(
        default=5, ge=1, le=60
    )

    long_break_duration: int = Field(
        default=15, ge=1, le=120
    )

    sessions_before_long_break: int = Field(
        default=4, ge=1, le=10
    )


class ProductivitySettingsCreate(
    ProductivitySettingsBase
):
    pass


class ProductivitySettingsUpdate(BaseModel):

    model_config = ConfigDict(extra="forbid")

    daily_study_goal: int | None = Field(
        default=None, ge=1, le=1440
    )

    weekly_study_goal: int | None = Field(
        default=None, ge=1, le=10080
    )

    focus_duration: int | None = Field(
        default=None, ge=1, le=120
    )

    short_break_duration: int | None = Field(
        default=None, ge=1, le=60
    )

    long_break_duration: int | None = Field(
        default=None, ge=1, le=120
    )

    sessions_before_long_break: int | None = Field(
        default=None, ge=1, le=10
    )


class ProductivitySettingsResponse(
    ProductivitySettingsBase
):

    model_config = ConfigDict(
        from_attributes=True
    )

    settings_id: int
    user_id: int
    created_at: datetime
    updated_at: datetime