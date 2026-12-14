
from datetime import datetime, timezone

from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.models.ai import (
    AIConversation,
    AIMessage,
    AIRecommendation
)


# ==========================================
# CONVERSATION REPOSITORY
# ==========================================

def create_conversation(db: Session, user_id: int, data: dict):

    conversation = AIConversation(
        user_id=user_id,
        **data
    )

    db.add(conversation)
    db.flush()
    db.refresh(conversation)

    return conversation


def get_conversations(
    db: Session,
    user_id: int,
    conversation_type=None,
    is_archived=None,
    is_pinned=None,
    search=None,
    page=1,
    page_size=20
):

    query = db.query(AIConversation).filter(
        AIConversation.user_id == user_id
    )

    if conversation_type is not None:
        query = query.filter(
            AIConversation.conversation_type == conversation_type
        )

    if is_archived is not None:
        query = query.filter(
            AIConversation.is_archived == is_archived
        )

    if is_pinned is not None:
        query = query.filter(
            AIConversation.is_pinned == is_pinned
        )

    if search:
        query = query.filter(
            AIConversation.title.contains(
                search,
                autoescape=True
            )
        )

    total = query.count()

    items = (
        query.order_by(
            AIConversation.is_pinned.desc(),
            func.coalesce(
                AIConversation.last_message_at,
                AIConversation.created_at
            ).desc(),
            AIConversation.conversation_id.desc()
        )
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    return items, total


def get_conversation_by_id(
    db: Session,
    user_id: int,
    conversation_id: int
):

    return db.query(AIConversation).filter(
        AIConversation.conversation_id == conversation_id,
        AIConversation.user_id == user_id
    ).first()


def get_all_conversations(db: Session, user_id: int):

    return db.query(AIConversation).filter(
        AIConversation.user_id == user_id
    ).all()


def update_conversation(
    db: Session,
    conversation: AIConversation,
    data: dict
):

    for key, value in data.items():
        setattr(conversation, key, value)

    db.flush()
    db.refresh(conversation)

    return conversation


def delete_conversation(
    db: Session,
    conversation: AIConversation
):

    db.delete(conversation)
    db.flush()


# ==========================================
# MESSAGE REPOSITORY
# ==========================================

def create_message(db: Session, data: dict):

    message = AIMessage(**data)

    db.add(message)
    db.flush()
    db.refresh(message)

    return message


def get_messages(
    db: Session,
    user_id: int,
    conversation_id: int,
    page=1,
    page_size=50,
    public_only=True
):

    query = (
        db.query(AIMessage)
        .join(
            AIConversation,
            AIMessage.conversation_id ==
            AIConversation.conversation_id
        )
        .filter(
            AIConversation.user_id == user_id,
            AIMessage.conversation_id == conversation_id
        )
    )

    if public_only:
        query = query.filter(
            AIMessage.role.in_(["user", "assistant"])
        )

    total = query.count()

    items = (
        query.order_by(
            AIMessage.created_at.desc(),
            AIMessage.message_id.desc()
        )
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    return items, total


def get_message_by_id(
    db: Session,
    user_id: int,
    message_id: int
):

    return (
        db.query(AIMessage)
        .join(
            AIConversation,
            AIMessage.conversation_id ==
            AIConversation.conversation_id
        )
        .filter(
            AIConversation.user_id == user_id,
            AIMessage.message_id == message_id
        )
        .first()
    )


def get_recent_messages(
    db: Session,
    user_id: int,
    conversation_id: int,
    limit=20
):

    messages = (
        db.query(AIMessage)
        .join(
            AIConversation,
            AIMessage.conversation_id ==
            AIConversation.conversation_id
        )
        .filter(
            AIConversation.user_id == user_id,
            AIMessage.conversation_id == conversation_id,
            AIMessage.status == "completed",
            AIMessage.role.in_(["user", "assistant"])
        )
        .order_by(
            AIMessage.created_at.desc(),
            AIMessage.message_id.desc()
        )
        .limit(limit)
        .all()
    )

    return list(reversed(messages))


def get_all_user_messages(
    db: Session,
    user_id: int
):

    return (
        db.query(AIMessage)
        .join(
            AIConversation,
            AIMessage.conversation_id ==
            AIConversation.conversation_id
        )
        .filter(
            AIConversation.user_id == user_id
        )
        .all()
    )


def update_message(
    db: Session,
    message: AIMessage,
    data: dict
):

    for key, value in data.items():
        setattr(message, key, value)

    db.flush()
    db.refresh(message)

    return message


def delete_message(
    db: Session,
    message: AIMessage
):

    db.delete(message)
    db.flush()


def get_last_message(
    db: Session,
    user_id: int,
    conversation_id: int
):

    return (
        db.query(AIMessage)
        .join(
            AIConversation,
            AIMessage.conversation_id ==
            AIConversation.conversation_id
        )
        .filter(
            AIConversation.user_id == user_id,
            AIMessage.conversation_id == conversation_id,
            AIMessage.role.in_(["user", "assistant"])
        )
        .order_by(
            AIMessage.created_at.desc(),
            AIMessage.message_id.desc()
        )
        .first()
    )


# ==========================================
# RECOMMENDATION REPOSITORY
# ==========================================

def create_recommendation(
    db: Session,
    user_id: int,
    data: dict
):

    recommendation = AIRecommendation(
        user_id=user_id,
        **data
    )

    db.add(recommendation)
    db.flush()
    db.refresh(recommendation)

    return recommendation


def get_recommendations(
    db: Session,
    user_id: int,
    recommendation_type=None,
    priority=None,
    status=None,
    search=None,
    page=1,
    page_size=20
):

    query = db.query(AIRecommendation).filter(
        AIRecommendation.user_id == user_id
    )

    if recommendation_type is not None:
        query = query.filter(
            AIRecommendation.recommendation_type ==
            recommendation_type
        )

    if priority is not None:
        query = query.filter(
            AIRecommendation.priority == priority
        )

    if status is not None:
        query = query.filter(
            AIRecommendation.status == status
        )

    if search:
        query = query.filter(
            or_(
                AIRecommendation.title.contains(
                    search,
                    autoescape=True
                ),
                AIRecommendation.description.contains(
                    search,
                    autoescape=True
                )
            )
        )

    total = query.count()

    items = (
        query.order_by(
            AIRecommendation.created_at.desc(),
            AIRecommendation.recommendation_id.desc()
        )
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    return items, total


def get_recommendation_by_id(
    db: Session,
    user_id: int,
    recommendation_id: int
):

    return db.query(AIRecommendation).filter(
        AIRecommendation.user_id == user_id,
        AIRecommendation.recommendation_id ==
        recommendation_id
    ).first()


def get_all_recommendations(
    db: Session,
    user_id: int
):

    return db.query(AIRecommendation).filter(
        AIRecommendation.user_id == user_id
    ).all()


def get_pending_recommendations(
    db: Session,
    user_id: int
):

    now = datetime.now(timezone.utc).replace(
        tzinfo=None
    )

    return db.query(AIRecommendation).filter(
        AIRecommendation.user_id == user_id,
        AIRecommendation.status == "pending",
        or_(
            AIRecommendation.expires_at.is_(None),
            AIRecommendation.expires_at > now
        )
    ).all()


def get_expired_recommendations(
    db: Session,
    user_id: int,
    now: datetime
):

    return db.query(AIRecommendation).filter(
        AIRecommendation.user_id == user_id,
        AIRecommendation.status == "pending",
        AIRecommendation.expires_at.is_not(None),
        AIRecommendation.expires_at <= now
    ).all()


def update_recommendation(
    db: Session,
    recommendation: AIRecommendation,
    data: dict
):

    for key, value in data.items():
        setattr(recommendation, key, value)

    db.flush()
    db.refresh(recommendation)

    return recommendation


def delete_recommendation(
    db: Session,
    recommendation: AIRecommendation
):

    db.delete(recommendation)
    db.flush()
