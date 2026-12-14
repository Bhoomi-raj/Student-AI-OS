from datetime import datetime
from typing import Literal, Any

from pydantic import Field, field_validator

from app.schemas.common import (
    BaseSchema,
    RequestSchema
)
MessageRole = Literal[
    "user",
    "assistant",
    "system",
    "tool"
]

MessageStatus = Literal[
    "pending",
    "completed",
    "failed"
]

MessageFeedback = Literal[
    "positive",
    "negative"
]
# ==========================================
# CREATE USER MESSAGE
# ==========================================

class AIMessageCreate(RequestSchema):

    content: str = Field(
        min_length=1,
        max_length=20000
    )

    @field_validator("content", mode="before")
    @classmethod
    def validate_content(cls, value):

        if isinstance(value, str):
            return value.strip()

        return value
    # ==========================================
# INTERNAL MESSAGE CREATION
# ==========================================

class AIMessageInternalCreate(RequestSchema):

    conversation_id: int = Field(gt=0)

    role: MessageRole

    content: str = Field(
        min_length=1,
        max_length=100000
    )

    model_name: str | None = Field(
        default=None,
        max_length=255
    )

    token_count: int | None = Field(
        default=None,
        ge=0
    )

    response_time_ms: int | None = Field(
        default=None,
        ge=0
    )

    message_metadata: dict[str, Any] | None = None

    status: MessageStatus = "completed"
    # ==========================================
# MESSAGE FEEDBACK
# ==========================================

class AIMessageFeedbackUpdate(RequestSchema):

    feedback: MessageFeedback | None
    # ==========================================
# MESSAGE RESPONSE
# ==========================================

class AIMessageResponse(BaseSchema):

    message_id: int

    conversation_id: int

    role: MessageRole

    content: str

    model_name: str | None = None

    token_count: int | None = Field(
        default=None,
        ge=0
    )

    response_time_ms: int | None = Field(
        default=None,
        ge=0
    )

    feedback: MessageFeedback | None = None

    status: MessageStatus

    created_at: datetime

    updated_at: datetime
    # ==========================================
# MESSAGE LIST RESPONSE
# ==========================================

class AIMessageListResponse(BaseSchema):

    conversation_id: int

    items: list[AIMessageResponse]

    total: int = Field(ge=0)

    page: int = Field(ge=1)

    page_size: int = Field(
        ge=1,
        le=100
    )

    total_pages: int = Field(ge=0)
    # ==========================================
# MESSAGE STATISTICS
# ==========================================

class AIMessageStatistics(BaseSchema):

    total_messages: int = Field(ge=0)

    user_messages: int = Field(ge=0)

    assistant_messages: int = Field(ge=0)

    system_messages: int = Field(ge=0)

    tool_messages: int = Field(ge=0)

    completed_messages: int = Field(ge=0)

    pending_messages: int = Field(ge=0)

    failed_messages: int = Field(ge=0)

    positive_feedback_count: int = Field(ge=0)

    negative_feedback_count: int = Field(ge=0)

    total_tokens: int = Field(ge=0)

    average_response_time_ms: float | None = Field(
        default=None,
        ge=0
    )

    success_percentage: float = Field(
        ge=0,
        le=100
    )

    satisfaction_percentage: float | None = Field(
        default=None,
        ge=0,
        le=100
    )