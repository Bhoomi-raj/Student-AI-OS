
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User

from app.services import ai_conversation_service as service

from app.schemas.common import MessageResponse

from app.schemas.ai_conversation import (
    ConversationType,
    AIConversationCreate,
    AIConversationUpdate,
    AIConversationPinUpdate,
    AIConversationArchiveUpdate,
    AIConversationResponse,
    AIConversationListResponse,
    AIConversationStatistics
)


router = APIRouter(
    prefix="/ai/conversations",
    tags=["AI Conversations"]
)


@router.post(
    "",
    response_model=AIConversationResponse,
    status_code=201
)
def create_conversation(
    request: AIConversationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return service.create_conversation(
        db, current_user.user_id, request
    )


@router.get(
    "",
    response_model=AIConversationListResponse
)
def get_conversations(
    conversation_type: ConversationType | None = None,
    is_archived: bool | None = False,
    is_pinned: bool | None = None,
    search: str | None = Query(default=None, max_length=255),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return service.get_conversations(
        db=db,
        user_id=current_user.user_id,
        conversation_type=conversation_type,
        is_archived=is_archived,
        is_pinned=is_pinned,
        search=search,
        page=page,
        page_size=page_size
    )


@router.get(
    "/statistics",
    response_model=AIConversationStatistics
)
def get_statistics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return service.get_conversation_statistics(
        db, current_user.user_id
    )


@router.get(
    "/{conversation_id}",
    response_model=AIConversationResponse
)
def get_conversation(
    conversation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return service.get_conversation(
        db, current_user.user_id, conversation_id
    )


@router.patch(
    "/{conversation_id}",
    response_model=AIConversationResponse
)
def update_conversation(
    conversation_id: int,
    request: AIConversationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return service.update_conversation(
        db, current_user.user_id,
        conversation_id, request
    )


@router.patch(
    "/{conversation_id}/pin",
    response_model=AIConversationResponse
)
def pin_conversation(
    conversation_id: int,
    request: AIConversationPinUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return service.update_conversation_pin(
        db, current_user.user_id,
        conversation_id, request
    )


@router.patch(
    "/{conversation_id}/archive",
    response_model=AIConversationResponse
)
def archive_conversation(
    conversation_id: int,
    request: AIConversationArchiveUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return service.update_conversation_archive(
        db, current_user.user_id,
        conversation_id, request
    )


@router.delete(
    "/{conversation_id}",
    response_model=MessageResponse
)
def delete_conversation(
    conversation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return service.delete_conversation(
        db, current_user.user_id, conversation_id
    )
