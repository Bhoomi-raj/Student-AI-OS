
from collections import Counter
from math import ceil

from fastapi import HTTPException
from sqlalchemy.exc import SQLAlchemyError, IntegrityError
from sqlalchemy.orm import Session

from app.repositories import ai_repository as repo

from app.schemas.ai_conversation import (
    AIConversationCreate,
    AIConversationUpdate,
    AIConversationPinUpdate,
    AIConversationArchiveUpdate,
    AIConversationListResponse,
    AIConversationStatistics
)


# ==========================================
# HELPERS
# ==========================================

def handle_database_error(db, error):

    db.rollback()

    if isinstance(error, IntegrityError):
        raise HTTPException(
            status_code=409,
            detail="Conversation data conflict"
        ) from error

    raise HTTPException(
        status_code=500,
        detail="Conversation database operation failed"
    ) from error


def require_conversation(
    db: Session,
    user_id: int,
    conversation_id: int
):

    conversation = repo.get_conversation_by_id(
        db=db,
        user_id=user_id,
        conversation_id=conversation_id
    )

    if conversation is None:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    return conversation


def validate_pagination(page, page_size):

    if page < 1 or not 1 <= page_size <= 100:
        raise HTTPException(
            status_code=422,
            detail="Invalid pagination parameters"
        )


# ==========================================
# CREATE CONVERSATION
# ==========================================

def create_conversation(
    db: Session,
    user_id: int,
    request: AIConversationCreate
):

    try:

        conversation = repo.create_conversation(
            db=db,
            user_id=user_id,
            data=request.model_dump()
        )

        db.commit()

        return conversation

    except SQLAlchemyError as error:
        handle_database_error(db, error)


# ==========================================
# LIST CONVERSATIONS
# ==========================================

def get_conversations(
    db: Session,
    user_id: int,
    conversation_type=None,
    is_archived=False,
    is_pinned=None,
    search=None,
    page=1,
    page_size=20
):

    validate_pagination(page, page_size)

    items, total = repo.get_conversations(
        db=db,
        user_id=user_id,
        conversation_type=conversation_type,
        is_archived=is_archived,
        is_pinned=is_pinned,
        search=search,
        page=page,
        page_size=page_size
    )

    return AIConversationListResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=ceil(total / page_size)
    )


# ==========================================
# GET SINGLE CONVERSATION
# ==========================================

def get_conversation(
    db: Session,
    user_id: int,
    conversation_id: int
):

    return require_conversation(
        db,
        user_id,
        conversation_id
    )


# ==========================================
# UPDATE CONVERSATION
# ==========================================

def update_conversation(
    db: Session,
    user_id: int,
    conversation_id: int,
    request: AIConversationUpdate
):

    conversation = require_conversation(
        db,
        user_id,
        conversation_id
    )

    data = request.model_dump(
        exclude_unset=True
    )

    if not data:
        return conversation

    try:

        conversation = repo.update_conversation(
            db,
            conversation,
            data
        )

        db.commit()

        return conversation

    except SQLAlchemyError as error:
        handle_database_error(db, error)


# ==========================================
# PIN CONVERSATION
# ==========================================

def update_conversation_pin(
    db: Session,
    user_id: int,
    conversation_id: int,
    request: AIConversationPinUpdate
):

    conversation = require_conversation(
        db,
        user_id,
        conversation_id
    )

    try:

        conversation = repo.update_conversation(
            db,
            conversation,
            {"is_pinned": request.is_pinned}
        )

        db.commit()

        return conversation

    except SQLAlchemyError as error:
        handle_database_error(db, error)


# ==========================================
# ARCHIVE CONVERSATION
# ==========================================

def update_conversation_archive(
    db: Session,
    user_id: int,
    conversation_id: int,
    request: AIConversationArchiveUpdate
):

    conversation = require_conversation(
        db,
        user_id,
        conversation_id
    )

    try:

        conversation = repo.update_conversation(
            db,
            conversation,
            {"is_archived": request.is_archived}
        )

        db.commit()

        return conversation

    except SQLAlchemyError as error:
        handle_database_error(db, error)


# ==========================================
# DELETE CONVERSATION
# ==========================================

def delete_conversation(
    db: Session,
    user_id: int,
    conversation_id: int
):

    conversation = require_conversation(
        db,
        user_id,
        conversation_id
    )

    try:

        repo.delete_conversation(
            db,
            conversation
        )

        db.commit()

        return {
            "message": "Conversation deleted successfully"
        }

    except SQLAlchemyError as error:
        handle_database_error(db, error)


# ==========================================
# CONVERSATION STATISTICS
# ==========================================

def calculate_conversation_statistics(conversations):

    total = len(conversations)

    archived = sum(
        1 for item in conversations
        if item.is_archived
    )

    pinned = sum(
        1 for item in conversations
        if item.is_pinned
    )

    types = Counter(
        item.conversation_type
        for item in conversations
    )

    return AIConversationStatistics(
        total_conversations=total,
        active_conversations=total - archived,
        archived_conversations=archived,
        pinned_conversations=pinned,
        general_conversations=types["general"],
        academic_conversations=types["academic"],
        career_conversations=types["career"],
        productivity_conversations=types["productivity"],
        coding_conversations=types["coding"],
        study_planning_conversations=types["study_planning"]
    )


def get_conversation_statistics(
    db: Session,
    user_id: int
):

    conversations = repo.get_all_conversations(
        db,
        user_id
    )

    return calculate_conversation_statistics(
        conversations
    )
