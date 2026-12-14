
from datetime import datetime

from pydantic import Field, field_validator

from app.schemas.common import BaseSchema, RequestSchema

from app.schemas.ai_conversation import (
    ConversationType,
    AIConversationResponse
)

from app.schemas.ai_message import AIMessageResponse


class AIChatRequest(RequestSchema):

    conversation_id: int | None = Field(
        default=None,
        gt=0
    )

    message: str = Field(
        min_length=1,
        max_length=20000
    )

    conversation_type: ConversationType = "general"

    allow_external_processing: bool = False

    include_student_context: bool = False

    include_conversation_history: bool = False

    @field_validator("message", mode="before")
    @classmethod
    def validate_message(cls, value):

        if isinstance(value, str):
            return value.strip()

        return value


class AIChatResponse(BaseSchema):

    conversation: AIConversationResponse

    user_message: AIMessageResponse

    assistant_message: AIMessageResponse

    detected_intent: str

    included_domains: list[str]

    context_used: bool

    model_name: str

    prompt_tokens: int | None = None

    completion_tokens: int | None = None

    total_tokens: int | None = None

    response_time_ms: int | None = None

    finish_reason: str | None = None

    generated_at: datetime


class AIChatAvailabilityResponse(BaseSchema):

    available: bool

    provider: str | None = None

    model_name: str | None = None

    message: str
