from datetime import datetime
from typing import Literal

from pydantic import Field, field_validator

from app.schemas.common import (
    BaseSchema,
    RequestSchema
)
ConversationType = Literal[
    "general",
    "academic",
    "career",
    "productivity",
    "coding",
    "study_planning"
]
# ==========================================
# CREATE CONVERSATION
# ==========================================

class AIConversationCreate(RequestSchema):

    title: str = Field(
        default="New Conversation",
        min_length=1,
        max_length=255
    )

    conversation_type: ConversationType = "general"

    @field_validator("title", mode="before")
    @classmethod
    def validate_title(cls, value):

        if isinstance(value, str):
            return value.strip()

        return value
        # ==========================================
# UPDATE CONVERSATION
# ==========================================

class AIConversationUpdate(RequestSchema):

    title: str | None = Field(
        default=None,
        min_length=1,
        max_length=255
    )

    conversation_type: ConversationType | None = None

    @field_validator(
        "title",
        "conversation_type",
        mode="before"
    )
    @classmethod
    def reject_explicit_null(cls, value):

        if value is None:
            raise ValueError("Field cannot be null")

        if isinstance(value, str):
            return value.strip()

        return value
    # ==========================================
# PIN CONVERSATION
# ==========================================

class AIConversationPinUpdate(RequestSchema):

    is_pinned: bool
    # ==========================================
# ARCHIVE CONVERSATION
# ==========================================

class AIConversationArchiveUpdate(RequestSchema):

    is_archived: bool
    # ==========================================
# CONVERSATION RESPONSE
# ==========================================

class AIConversationResponse(BaseSchema):

    conversation_id: int

    user_id: int

    title: str

    conversation_type: ConversationType

    model_name: str | None = None

    summary: str | None = None

    is_pinned: bool

    is_archived: bool

    last_message_at: datetime | None = None

    created_at: datetime

    updated_at: datetime
    # ==========================================
# CONVERSATION LIST RESPONSE
# ==========================================

class AIConversationListResponse(BaseSchema):

    items: list[AIConversationResponse]

    total: int = Field(ge=0)

    page: int = Field(ge=1)

    page_size: int = Field(ge=1, le=100)

    total_pages: int = Field(ge=0)
    # ==========================================
# CONVERSATION STATISTICS
# ==========================================

class AIConversationStatistics(BaseSchema):

    total_conversations: int = Field(ge=0)

    active_conversations: int = Field(ge=0)

    archived_conversations: int = Field(ge=0)

    pinned_conversations: int = Field(ge=0)

    general_conversations: int = Field(ge=0)

    academic_conversations: int = Field(ge=0)

    career_conversations: int = Field(ge=0)

    productivity_conversations: int = Field(ge=0)

    coding_conversations: int = Field(ge=0)

    study_planning_conversations: int = Field(ge=0) 