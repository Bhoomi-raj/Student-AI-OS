
from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    Integer,
    BigInteger,
    String,
    Text,
    Boolean,
    DateTime,
    Numeric,
    Enum,
    JSON,
    ForeignKey,
    CheckConstraint,
    Index,
    text
)

from sqlalchemy.dialects.mysql import LONGTEXT
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.mixins import TimestampMixin


# ==========================================
# 1. AI RECOMMENDATION
# ==========================================

class AIRecommendation(TimestampMixin, Base):

    __tablename__ = "ai_recommendations"

    __table_args__ = (
        CheckConstraint("confidence_score BETWEEN 0 AND 1"),
        Index("idx_user_recommendations", "user_id", "status"),
    )

    recommendation_id: Mapped[int] = mapped_column(
        Integer, primary_key=True, autoincrement=True
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.user_id", ondelete="CASCADE")
    )

    title: Mapped[str] = mapped_column(String(255))

    description: Mapped[str] = mapped_column(Text)

    recommendation_type: Mapped[str] = mapped_column(
        Enum(
            "academic",
            "attendance",
            "career",
            "skill_gap",
            "productivity",
            "study_plan",
            "resource",
            "other"
        )
    )

    priority: Mapped[str] = mapped_column(
        Enum("low", "medium", "high", "critical"),
        server_default="medium"
    )

    confidence_score: Mapped[Decimal | None] = mapped_column(
        Numeric(5, 4)
    )

    context_data: Mapped[dict | None] = mapped_column(
        JSON(none_as_null=True)
    )

    status: Mapped[str] = mapped_column(
        Enum(
            "pending",
            "accepted",
            "rejected",
            "completed",
            "expired"
        ),
        server_default="pending"
    )

    feedback: Mapped[str | None] = mapped_column(Text)

    expires_at: Mapped[datetime | None] = mapped_column(
        DateTime
    )

    responded_at: Mapped[datetime | None] = mapped_column(
        DateTime
    )

    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime
    )

    user: Mapped["User"] = relationship(
        back_populates="ai_recommendations"
    )


# ==========================================
# 2. AI CONVERSATION
# ==========================================

class AIConversation(TimestampMixin, Base):

    __tablename__ = "ai_conversations"

    __table_args__ = (
        Index(
            "idx_user_conversations",
            "user_id",
            "last_message_at"
        ),
    )

    conversation_id: Mapped[int] = mapped_column(
        Integer, primary_key=True, autoincrement=True
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.user_id", ondelete="CASCADE")
    )

    title: Mapped[str] = mapped_column(
        String(255),
        server_default="New Conversation"
    )

    conversation_type: Mapped[str] = mapped_column(
        Enum(
            "general",
            "academic",
            "career",
            "productivity",
            "coding",
            "study_planning"
        ),
        server_default="general"
    )

    model_name: Mapped[str | None] = mapped_column(
        String(150)
    )

    summary: Mapped[str | None] = mapped_column(Text)

    is_pinned: Mapped[bool] = mapped_column(
        Boolean, server_default=text("0")
    )

    is_archived: Mapped[bool] = mapped_column(
        Boolean, server_default=text("0")
    )

    last_message_at: Mapped[datetime | None] = mapped_column(
        DateTime
    )

    user: Mapped["User"] = relationship(
        back_populates="ai_conversations"
    )

    messages: Mapped[list["AIMessage"]] = relationship(
        back_populates="conversation",
        cascade="all, delete-orphan",
        passive_deletes=True,
        order_by="AIMessage.message_id"
    )


# ==========================================
# 3. AI MESSAGE
# ==========================================

class AIMessage(TimestampMixin, Base):

    __tablename__ = "ai_messages"

    __table_args__ = (
        CheckConstraint("token_count >= 0"),
        CheckConstraint("response_time_ms >= 0"),
        Index(
            "idx_conversation_messages",
            "conversation_id",
            "message_id"
        ),
    )

    message_id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True
    )

    conversation_id: Mapped[int] = mapped_column(
        ForeignKey(
            "ai_conversations.conversation_id",
            ondelete="CASCADE"
        )
    )

    role: Mapped[str] = mapped_column(
        Enum(
            "user",
            "assistant",
            "system",
            "tool"
        )
    )

    content: Mapped[str] = mapped_column(LONGTEXT)

    model_name: Mapped[str | None] = mapped_column(
        String(150)
    )

    token_count: Mapped[int | None] = mapped_column(
        Integer
    )

    response_time_ms: Mapped[int | None] = mapped_column(
        Integer
    )

    message_metadata: Mapped[dict | None] = mapped_column(
        "metadata",
        JSON(none_as_null=True)
    )

    feedback: Mapped[str | None] = mapped_column(
        Enum("positive", "negative")
    )

    status: Mapped[str] = mapped_column(
        Enum("pending", "completed", "failed"),
        server_default="completed"
    )

    conversation: Mapped["AIConversation"] = relationship(
        back_populates="messages"
    )
