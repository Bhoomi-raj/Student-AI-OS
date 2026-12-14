
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User

from app.services import ai_message_service as service

from app.schemas.common import MessageResponse

from app.schemas.ai_message import (
    AIMessageCreate,
    AIMessageFeedbackUpdate,
    AIMessageResponse,
    AIMessageListResponse,
    AIMessageStatistics
)


router = APIRouter(
    prefix="/ai",
    tags=["AI Messages"]
)


@router.post(
    "/conversations/{conversation_id}/messages",
    response_model=AIMessageResponse,
    status_code=201
)
def create_message(
    conversation_id: int,
    request: AIMessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return service.create_user_message(
        db, current_user.user_id,
        conversation_id, request
    )


@router.get(
    "/conversations/{conversation_id}/messages",
    response_model=AIMessageListResponse
)
def get_messages(
    conversation_id: int,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return service.get_messages(
        db=db,
        user_id=current_user.user_id,
        conversation_id=conversation_id,
        page=page,
        page_size=page_size
    )


@router.get(
    "/messages/statistics",
    response_model=AIMessageStatistics
)
def get_statistics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return service.get_message_statistics(
        db, current_user.user_id
    )


@router.get(
    "/messages/{message_id}",
    response_model=AIMessageResponse
)
def get_message(
    message_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return service.get_message(
        db, current_user.user_id, message_id
    )


@router.patch(
    "/messages/{message_id}/feedback",
    response_model=AIMessageResponse
)
def update_feedback(
    message_id: int,
    request: AIMessageFeedbackUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return service.update_message_feedback(
        db, current_user.user_id,
        message_id, request
    )


@router.delete(
    "/messages/{message_id}",
    response_model=MessageResponse
)
def delete_message(
    message_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return service.delete_message(
        db, current_user.user_id, message_id
    )
