
from datetime import datetime, timezone

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.ai.intent_classifier import classify_intent

from app.ai.prompt_builder import build_llm_messages

from app.ai.llm_provider import get_llm_provider

from app.ai.base_provider import (
    LLMProviderError,
    LLMConfigurationError,
    LLMAuthenticationError,
    LLMRateLimitError,
    LLMTimeoutError
)

from app.services import (
    ai_conversation_service,
    ai_message_service,
    ai_context_service
)

from app.schemas.ai_chat import (
    AIChatRequest,
    AIChatResponse,
    AIChatAvailabilityResponse
)

from app.schemas.ai_conversation import (
    AIConversationCreate
)

from app.schemas.ai_message import (
    AIMessageCreate,
    AIMessageInternalCreate
)


# ==========================================
# HELPERS
# ==========================================

def utc_now():

    return datetime.now(timezone.utc).replace(
        tzinfo=None
    )


def handle_provider_error(error):

    if isinstance(error, LLMConfigurationError):

        raise HTTPException(
            status_code=503,
            detail="AI service is not configured"
        ) from error

    if isinstance(error, LLMAuthenticationError):

        raise HTTPException(
            status_code=503,
            detail="AI provider authentication failed"
        ) from error

    if isinstance(error, LLMRateLimitError):

        raise HTTPException(
            status_code=429,
            detail="AI usage limit reached. Try again later."
        ) from error

    if isinstance(error, LLMTimeoutError):

        raise HTTPException(
            status_code=504,
            detail="AI response timed out"
        ) from error

    raise HTTPException(
        status_code=502,
        detail="Unable to generate AI response"
    ) from error


# ==========================================
# CHECK AI AVAILABILITY
# ==========================================

def get_chat_availability():

    try:

        provider = get_llm_provider()

        return AIChatAvailabilityResponse(
            available=True,
            provider="openai_compatible",
            model_name=provider.model,
            message="AI provider is configured"
        )

    except LLMProviderError:

        return AIChatAvailabilityResponse(
            available=False,
            message="AI provider is not configured"
        )


# ==========================================
# GET OR CREATE CONVERSATION
# ==========================================

def resolve_conversation(
    db: Session,
    user_id: int,
    request: AIChatRequest
):

    if request.conversation_id is not None:

        conversation = (
            ai_conversation_service.require_conversation(
                db,
                user_id,
                request.conversation_id
            )
        )

        if conversation.is_archived:

            raise HTTPException(
                status_code=409,
                detail="Conversation is archived"
            )

        return conversation

    return ai_conversation_service.create_conversation(
        db=db,
        user_id=user_id,
        request=AIConversationCreate(
            conversation_type=request.conversation_type
        )
    )


# ==========================================
# SAVE FAILED AI RESPONSE
# ==========================================

def save_failed_response(
    db,
    user_id,
    conversation_id,
    error
):

    try:

        ai_message_service.create_internal_message(
            db=db,
            user_id=user_id,
            request=AIMessageInternalCreate(
                conversation_id=conversation_id,
                role="assistant",
                content="Unable to generate a response. Please try again.",
                status="failed",
                message_metadata={
                    "error_type": type(error).__name__
                }
            )
        )

    except Exception:

        db.rollback()


# ==========================================
# MAIN CHAT ORCHESTRATION
# ==========================================

def generate_chat_response(
    db: Session,
    user_id: int,
    request: AIChatRequest
):

    # 1. Explicit permission for external AI processing

    if not request.allow_external_processing:

        raise HTTPException(
            status_code=403,
            detail="External AI processing requires consent"
        )

    # 2. Validate provider configuration

    try:

        provider = get_llm_provider()

    except LLMProviderError as error:

        handle_provider_error(error)

    # 3. Resolve conversation

    conversation = resolve_conversation(
        db,
        user_id,
        request
    )

    conversation_id = conversation.conversation_id

    # 4. Detect intent

    classification = classify_intent(
        message=request.message,
        conversation_type=conversation.conversation_type
    )

    intent = classification["intent"]

    domains = (
        classification["domains"]
        if request.include_student_context
        else []
    )

    # 5. Retrieve previous conversation history

    history = []

    if request.include_conversation_history:

        history = ai_message_service.get_conversation_history(
            db=db,
            user_id=user_id,
            conversation_id=conversation_id,
            limit=20
        )

    # 6. Build personalized student context

    student_context = {}

    if request.include_student_context and domains:

        student_context = (
            ai_context_service.build_student_context(
                db=db,
                user_id=user_id,
                conversation_type=conversation.conversation_type,
                domains=domains
            )
        )

    # 7. Build LLM prompt

    messages = build_llm_messages(
        user_message=request.message,
        intent=intent,
        student_context=student_context,
        history=history
    )

    # 8. Save user message

    user_message = ai_message_service.create_user_message(
        db=db,
        user_id=user_id,
        conversation_id=conversation_id,
        request=AIMessageCreate(
            content=request.message
        )
    )

    # 9. Generate AI response

    try:

        result = provider.generate(
            messages=messages
        )

    except LLMProviderError as error:

        save_failed_response(
            db,
            user_id,
            conversation_id,
            error
        )

        handle_provider_error(error)

    # 10. Save assistant response

    assistant_message = (
        ai_message_service.create_internal_message(
            db=db,
            user_id=user_id,
            request=AIMessageInternalCreate(

                conversation_id=conversation_id,

                role="assistant",

                content=result.content[:100000],

                model_name=result.model_name,

                token_count=result.total_tokens,

                response_time_ms=result.response_time_ms,

                status="completed",

                message_metadata={
                    "detected_intent": intent,
                    "included_domains": domains,
                    "prompt_tokens": result.prompt_tokens,
                    "completion_tokens": result.completion_tokens,
                    "finish_reason": result.finish_reason
                }
            )
        )
    )

    # 11. Retrieve updated conversation

    conversation = (
        ai_conversation_service.require_conversation(
            db,
            user_id,
            conversation_id
        )
    )

    # 12. Return complete response

    return AIChatResponse(

        conversation=conversation,

        user_message=user_message,

        assistant_message=assistant_message,

        detected_intent=intent,

        included_domains=domains,

        context_used=bool(student_context),

        model_name=result.model_name,

        prompt_tokens=result.prompt_tokens,

        completion_tokens=result.completion_tokens,

        total_tokens=result.total_tokens,

        response_time_ms=result.response_time_ms,

        finish_reason=result.finish_reason,

        generated_at=utc_now()
    )
