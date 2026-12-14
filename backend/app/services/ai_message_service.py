
from datetime import datetime, timezone
from collections import Counter
from math import ceil

from fastapi import HTTPException
from sqlalchemy.exc import SQLAlchemyError, IntegrityError
from sqlalchemy.orm import Session

from app.repositories import ai_repository as repo

from app.services.ai_conversation_service import (
    require_conversation,
    validate_pagination
)

from app.schemas.ai_message import (
    AIMessageCreate,
    AIMessageInternalCreate,
    AIMessageFeedbackUpdate,
    AIMessageListResponse,
    AIMessageStatistics
)


# ==========================================
# HELPERS
# ==========================================

def utc_now():

    return datetime.now(timezone.utc).replace(
        tzinfo=None
    )


def handle_database_error(db, error):

    db.rollback()

    if isinstance(error, IntegrityError):
        raise HTTPException(
            status_code=409,
            detail="Message data conflict"
        ) from error

    raise HTTPException(
        status_code=500,
        detail="Message database operation failed"
    ) from error


def require_message(
    db: Session,
    user_id: int,
    message_id: int
):

    message = repo.get_message_by_id(
        db,
        user_id,
        message_id
    )

    if message is None or message.role not in (
        "user",
        "assistant"
    ):
        raise HTTPException(
            status_code=404,
            detail="Message not found"
        )

    return message


# ==========================================
# CREATE USER MESSAGE
# ==========================================

def create_user_message(
    db: Session,
    user_id: int,
    conversation_id: int,
    request: AIMessageCreate
):

    conversation = require_conversation(
        db,
        user_id,
        conversation_id
    )

    if conversation.is_archived:
        raise HTTPException(
            status_code=409,
            detail="Restore conversation before sending messages"
        )

    try:

        message = repo.create_message(
            db=db,
            data={
                "conversation_id": conversation_id,
                "role": "user",
                "content": request.content,
                "status": "completed"
            }
        )

        updates = {
            "last_message_at": utc_now()
        }

        if conversation.title == "New Conversation":

            title = " ".join(
                request.content.split()
            )

            if len(title) > 60:
                title = title[:57] + "..."

            updates["title"] = title

        repo.update_conversation(
            db,
            conversation,
            updates
        )

        db.commit()

        return message

    except SQLAlchemyError as error:
        handle_database_error(db, error)


# ==========================================
# CREATE INTERNAL MESSAGE
# ==========================================

def create_internal_message(
    db: Session,
    user_id: int,
    request: AIMessageInternalCreate
):

    conversation = require_conversation(
        db,
        user_id,
        request.conversation_id
    )

    if conversation.is_archived:
        raise HTTPException(
            status_code=409,
            detail="Conversation is archived"
        )

    try:

        message = repo.create_message(
            db,
            request.model_dump()
        )

        updates = {}

        if request.role in ("user", "assistant"):
            updates["last_message_at"] = utc_now()

        if (
            request.role == "assistant"
            and request.status == "completed"
            and request.model_name
        ):
            updates["model_name"] = request.model_name

        if updates:
            repo.update_conversation(
                db,
                conversation,
                updates
            )

        db.commit()

        return message

    except SQLAlchemyError as error:
        handle_database_error(db, error)


# ==========================================
# GET CONVERSATION MESSAGES
# ==========================================

def get_messages(
    db: Session,
    user_id: int,
    conversation_id: int,
    page=1,
    page_size=50
):

    require_conversation(
        db,
        user_id,
        conversation_id
    )

    validate_pagination(
        page,
        page_size
    )

    items, total = repo.get_messages(
        db=db,
        user_id=user_id,
        conversation_id=conversation_id,
        page=page,
        page_size=page_size,
        public_only=True
    )

    return AIMessageListResponse(
        conversation_id=conversation_id,
        items=list(reversed(items)),
        total=total,
        page=page,
        page_size=page_size,
        total_pages=ceil(total / page_size)
    )


# ==========================================
# GET SINGLE MESSAGE
# ==========================================

def get_message(
    db: Session,
    user_id: int,
    message_id: int
):

    return require_message(
        db,
        user_id,
        message_id
    )


# ==========================================
# UPDATE MESSAGE FEEDBACK
# ==========================================

def update_message_feedback(
    db: Session,
    user_id: int,
    message_id: int,
    request: AIMessageFeedbackUpdate
):

    message = require_message(
        db,
        user_id,
        message_id
    )

    if message.role != "assistant":
        raise HTTPException(
            status_code=400,
            detail="Feedback is only allowed on AI responses"
        )

    if message.status != "completed":
        raise HTTPException(
            status_code=400,
            detail="Message is not completed"
        )

    try:

        message = repo.update_message(
            db,
            message,
            {"feedback": request.feedback}
        )

        db.commit()

        return message

    except SQLAlchemyError as error:
        handle_database_error(db, error)


# ==========================================
# DELETE MESSAGE
# ==========================================

def delete_message(
    db: Session,
    user_id: int,
    message_id: int
):

    message = require_message(
        db,
        user_id,
        message_id
    )

    conversation = require_conversation(
        db,
        user_id,
        message.conversation_id
    )

    try:

        repo.delete_message(
            db,
            message
        )

        last_message = repo.get_last_message(
            db,
            user_id,
            conversation.conversation_id
        )

        repo.update_conversation(
            db,
            conversation,
            {
                "last_message_at": (
                    last_message.created_at
                    if last_message else None
                )
            }
        )

        db.commit()

        return {
            "message": "Message deleted successfully"
        }

    except SQLAlchemyError as error:
        handle_database_error(db, error)


# ==========================================
# RECENT CONVERSATION HISTORY
# ==========================================

def get_conversation_history(
    db: Session,
    user_id: int,
    conversation_id: int,
    limit=20
):

    require_conversation(
        db,
        user_id,
        conversation_id
    )

    if not 1 <= limit <= 100:
        raise HTTPException(
            status_code=422,
            detail="Invalid history limit"
        )

    messages = repo.get_recent_messages(
        db,
        user_id,
        conversation_id,
        limit
    )

    return [
        {
            "role": message.role,
            "content": message.content
        }
        for message in messages
    ]


# ==========================================
# MESSAGE STATISTICS
# ==========================================

def calculate_message_statistics(messages):

    total = len(messages)

    roles = Counter(
        message.role
        for message in messages
    )

    statuses = Counter(
        message.status
        for message in messages
    )

    assistant_messages = [
        message
        for message in messages
        if message.role == "assistant"
    ]

    completed_assistant_messages = [
        message
        for message in assistant_messages
        if message.status == "completed"
    ]

    failed_assistant_messages = [
        message
        for message in assistant_messages
        if message.status == "failed"
    ]

    positive = sum(
        1
        for message in completed_assistant_messages
        if message.feedback == "positive"
    )

    negative = sum(
        1
        for message in completed_assistant_messages
        if message.feedback == "negative"
    )

    total_tokens = sum(
        message.token_count or 0
        for message in messages
    )

    response_times = [
        message.response_time_ms
        for message in completed_assistant_messages
        if message.response_time_ms is not None
    ]

    resolved = (
        len(completed_assistant_messages)
        + len(failed_assistant_messages)
    )

    success_percentage = (
        round(
            len(completed_assistant_messages)
            / resolved * 100,
            2
        )
        if resolved else 0.0
    )

    total_feedback = positive + negative

    satisfaction_percentage = (
        round(
            positive / total_feedback * 100,
            2
        )
        if total_feedback else None
    )

    return AIMessageStatistics(
        total_messages=total,
        user_messages=roles["user"],
        assistant_messages=roles["assistant"],
        system_messages=roles["system"],
        tool_messages=roles["tool"],
        completed_messages=statuses["completed"],
        pending_messages=statuses["pending"],
        failed_messages=statuses["failed"],
        positive_feedback_count=positive,
        negative_feedback_count=negative,
        total_tokens=total_tokens,
        average_response_time_ms=(
            round(
                sum(response_times)
                / len(response_times),
                2
            )
            if response_times else None
        ),
        success_percentage=success_percentage,
        satisfaction_percentage=satisfaction_percentage
    )


def get_message_statistics(
    db: Session,
    user_id: int
):

    messages = repo.get_all_user_messages(
        db,
        user_id
    )

    return calculate_message_statistics(
        messages
    )
