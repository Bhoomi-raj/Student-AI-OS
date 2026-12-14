from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


ReminderType = Literal[
    "academic",
    "career",
    "personal",
    "task",
    "other",
    "dsa",
    "skills"
]

ReminderStatus = Literal[
    "pending",
    "sent",
    "cancelled",
    "completed"
]

ReminderPriority = Literal[
    "low",
    "medium",
    "high"
]

NotificationType = Literal[
    "in_app",
    "email",
    "both"
]


class ReminderBase(BaseModel):
    priority: ReminderPriority = "medium"
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    title: str = Field(
        min_length=1,
        max_length=255
    )

    description: str | None = None

    reminder_type: ReminderType

    reminder_time: datetime

    notification_type: NotificationType = "in_app"


class ReminderCreate(ReminderBase):
    pass


class ReminderUpdate(BaseModel):
    priority: ReminderPriority | None = None
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    title: str | None = Field(
        default=None,
        min_length=1,
        max_length=255
    )

    description: str | None = None

    reminder_type: ReminderType | None = None

    reminder_time: datetime | None = None

    notification_type: NotificationType | None = None


class ReminderStatusUpdate(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )

    status: ReminderStatus


class ReminderResponse(ReminderBase):
    snooze_count: int = 0
    completed_at: datetime | None = None
    model_config = ConfigDict(
        from_attributes=True
    )

    reminder_id: int

    user_id: int

    status: ReminderStatus

    sent_at: datetime | None = None

    created_at: datetime

    updated_at: datetime

class ReminderSnooze(BaseModel):

    model_config = ConfigDict(extra="forbid")

    minutes: int = Field(gt=0, le=1440)    