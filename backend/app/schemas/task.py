from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

TaskCategory = Literal[
    "academic",
    "career",
    "personal",
    "other",
    "dsa",
    "skills"
]

TaskPriority = Literal[
    "low",
    "medium",
    "high",
    "urgent"
]

TaskStatus = Literal[
    "pending",
    "in_progress",
    "completed",
    "cancelled"
]


class TaskBase(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    title: str = Field(
        min_length=1,
        max_length=255
    )

    description: str | None = None

    category: TaskCategory = "personal"

    priority: TaskPriority = "medium"

    status: TaskStatus = "pending"

    deadline: datetime | None = None

    estimated_minutes: int | None = Field(
        default=None,
        gt=0
    )


class TaskCreate(TaskBase):
    pass


class TaskUpdate(BaseModel):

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

    category: TaskCategory | None = None

    priority: TaskPriority | None = None

    status: TaskStatus | None = None

    deadline: datetime | None = None

    estimated_minutes: int | None = Field(
        default=None,
        gt=0
    )


class TaskStatusUpdate(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )

    status: TaskStatus


class TaskResponse(TaskBase):

    model_config = ConfigDict(
        from_attributes=True
    )

    task_id: int

    user_id: int

    completed_at: datetime | None = None

    created_at: datetime

    updated_at: datetime