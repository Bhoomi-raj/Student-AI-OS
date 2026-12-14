
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User

from app.services import ai_chat_service as service

from app.schemas.ai_chat import (
    AIChatRequest,
    AIChatResponse,
    AIChatAvailabilityResponse
)


router = APIRouter(
    prefix="/ai/chat",
    tags=["AI Chat"]
)


@router.get(
    "/availability",
    response_model=AIChatAvailabilityResponse
)
def get_availability(
    current_user: User = Depends(get_current_user)
):
    return service.get_chat_availability()


@router.post(
    "",
    response_model=AIChatResponse
)
def generate_chat(
    request: AIChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return service.generate_chat_response(
        db, current_user.user_id, request
    )
