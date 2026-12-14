from datetime import date, datetime, time
from decimal import Decimal

from sqlalchemy import (
    Integer,
    String,
    Text,
    Date,
    DateTime,
    Time,
    Numeric,
    Enum,
    ForeignKey,
    CheckConstraint,
    Index,
    JSON,
    text
)

from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.mixins import TimestampMixin


# ==========================================
# 1. TASK MODEL
# ==========================================

class Task(TimestampMixin, Base):

    __tablename__ = "tasks"

    __table_args__ = (
        CheckConstraint("estimated_minutes > 0"),
        Index(
            "idx_tasks_user_status_deadline",
            "user_id",
            "status",
            "deadline"
        ),
    )

    task_id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.user_id", ondelete="CASCADE"),
        nullable=False
    )

    title: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    description: Mapped[str | None] = mapped_column(Text)

    category: Mapped[str] = mapped_column(
        Enum(
            "academic",
            "career",
            "personal",
            "other",
            "dsa",
            "skills"
        ),
        nullable=False,
        server_default="personal"
    )

    priority: Mapped[str] = mapped_column(
        Enum("low", "medium", "high", "urgent"),
        nullable=False,
        server_default="medium"
    )

    status: Mapped[str] = mapped_column(
        Enum("pending", "in_progress", "completed", "cancelled"),
        nullable=False,
        server_default="pending"
    )

    deadline: Mapped[datetime | None] = mapped_column(
        DateTime
    )

    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime
    )

    estimated_minutes: Mapped[int | None] = mapped_column(
        Integer
    )

    user: Mapped["User"] = relationship(
        back_populates="tasks"
    )
    study_sessions: Mapped[list["StudySession"]] = relationship(
        back_populates="task",
        passive_deletes=True
    )

# ==========================================
# 2. GOAL MODEL
# ==========================================

class Goal(TimestampMixin, Base):

    __tablename__ = "goals"

    __table_args__ = (
    CheckConstraint(
        "progress_percentage BETWEEN 0 AND 100"
    ),
    CheckConstraint("target_date >= start_date"),
    CheckConstraint("target_value > 0"),
    CheckConstraint("current_value >= 0"),
    Index(
        "idx_goals_user_status",
        "user_id",
        "status"
    ),
)

    goal_id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.user_id", ondelete="CASCADE"),
        nullable=False
    )

    title: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    description: Mapped[str | None] = mapped_column(Text)

    category: Mapped[str] = mapped_column(
    Enum(
        "academic",
        "career",
        "personal",
        "other",
        "dsa",
        "skills"
    ),
    nullable=False,
    server_default="personal"
)

    goal_type: Mapped[str] = mapped_column(
        Enum("short_term", "long_term"),
        nullable=False
    )
    period: Mapped[str] = mapped_column(
    Enum(
        "daily",
        "weekly",
        "monthly",
        "long_term"
    ),
    nullable=False,
    server_default="long_term"
)

    target_value: Mapped[Decimal] = mapped_column(
        Numeric(12, 2),
        nullable=False,
        server_default=text("100.00")
    )

    current_value: Mapped[Decimal] = mapped_column(
        Numeric(12, 2),
        nullable=False,
        server_default=text("0.00")
    )

    unit: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        server_default="percent"
    )

    start_date: Mapped[date] = mapped_column(
        Date,
        nullable=False
    )

    target_date: Mapped[date | None] = mapped_column(
        Date
    )

    progress_percentage: Mapped[Decimal] = mapped_column(
        Numeric(5, 2),
        nullable=False,
        server_default=text("0.00")
    )

    priority: Mapped[str] = mapped_column(
        Enum("low", "medium", "high"),
        nullable=False,
        server_default="medium"
    )

    status: Mapped[str] = mapped_column(
        Enum("pending", "in_progress", "completed", "cancelled"),
        nullable=False,
        server_default="pending"
    )

    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime
    )

    user: Mapped["User"] = relationship(
        back_populates="goals"
    )


# ==========================================
# 3. REMINDER MODEL
# ==========================================

class Reminder(TimestampMixin, Base):

    __tablename__ = "reminders"

    __table_args__ = (
    CheckConstraint("snooze_count >= 0"),
    Index(
        "idx_reminder_schedule",
        "status",
        "reminder_time"
    ),
    Index(
        "idx_reminders_user_time",
        "user_id",
        "reminder_time"
    ),
)

    reminder_id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.user_id", ondelete="CASCADE"),
        nullable=False
    )

    title: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    description: Mapped[str | None] = mapped_column(Text)

    reminder_type: Mapped[str] = mapped_column(
    Enum(
        "academic",
        "career",
        "personal",
        "task",
        "other",
        "dsa",
        "skills"
    ),
    nullable=False,
    server_default="personal"
)
    priority: Mapped[str] = mapped_column(
    Enum("low", "medium", "high"),
    nullable=False,
    server_default="medium"
)

    reminder_time: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False
    )

    status: Mapped[str] = mapped_column(
    Enum(
        "pending",
        "sent",
        "cancelled",
        "completed"
    ),
    nullable=False,
    server_default="pending"
)

    notification_type: Mapped[str] = mapped_column(
        Enum("in_app", "email", "both"),
        nullable=False,
        server_default="in_app"
    )

    sent_at: Mapped[datetime | None] = mapped_column(
        DateTime
    )
    snooze_count: Mapped[int] = mapped_column(
    Integer,
    nullable=False,
    server_default=text("0")
)

    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True
    )

    user: Mapped["User"] = relationship(
        back_populates="reminders"
    )


# ==========================================
# 4. STUDY SESSION MODEL
# ==========================================

class StudySession(TimestampMixin, Base):

    __tablename__ = "study_sessions"

    __table_args__ = (
        CheckConstraint("break_minutes >= 0"),
        CheckConstraint("focus_rating BETWEEN 1 AND 5"),
        CheckConstraint("end_time > start_time"),
        Index(
            "idx_study_sessions",
            "user_id",
            "start_time"
        ),
    )

    session_id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.user_id", ondelete="CASCADE"),
        nullable=False
    )
    task_id: Mapped[int | None] = mapped_column(
        ForeignKey(
            "tasks.task_id",
            ondelete="SET NULL"
        ),
        nullable=True
    )

    focus_session_id: Mapped[str | None] = mapped_column(
        String(36),
        unique=True,
        nullable=True
    )
    title: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    category: Mapped[str] = mapped_column(
        Enum(
            "academic",
            "career",
            "personal",
            "other",
            "dsa",
            "skills"
        ),
        nullable=False,
        server_default="academic"
    )

    session_type: Mapped[str] = mapped_column(
        Enum("normal", "pomodoro", "deep_work"),
        nullable=False,
        server_default="normal"
    )

    start_time: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False
    )

    end_time: Mapped[datetime | None] = mapped_column(
        DateTime
    )

    break_minutes: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        server_default=text("0")
    )

    focus_rating: Mapped[int | None] = mapped_column(
        Integer
    )

    status: Mapped[str] = mapped_column(
        Enum("ongoing", "completed", "cancelled"),
        nullable=False,
        server_default="ongoing"
    )

    notes: Mapped[str | None] = mapped_column(Text)

    user: Mapped["User"] = relationship(
        back_populates="study_sessions"
    )

    task: Mapped["Task | None"] = relationship(
        back_populates="study_sessions"
    )


# ==========================================
# 5. STUDY PLAN MODEL
# ==========================================

class StudyPlan(TimestampMixin, Base):

    __tablename__ = "study_plans"

    __table_args__ = (
    CheckConstraint("end_date >= start_date"),
    CheckConstraint("target_study_minutes > 0"),
    CheckConstraint("available_minutes > 0"),
    Index(
        "idx_study_plans_user_status",
        "user_id",
        "status"
    ),
)

    plan_id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.user_id", ondelete="CASCADE"),
        nullable=False
    )
    
    title: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    description: Mapped[str | None] = mapped_column(Text)

    category: Mapped[str] = mapped_column(
        Enum("academic", "career", "mixed"),
        nullable=False,
        server_default="academic"
    )

    plan_type: Mapped[str] = mapped_column(
        Enum("daily", "weekly", "monthly", "custom"),
        nullable=False,
        server_default="daily"
    )

    start_date: Mapped[date] = mapped_column(
        Date,
        nullable=False
    )

    end_date: Mapped[date] = mapped_column(
        Date,
        nullable=False
    )

    target_study_minutes: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )
    available_minutes: Mapped[int | None] = mapped_column(
    Integer,
    nullable=True
)

    planner_settings: Mapped[dict | None] = mapped_column(
        JSON,
        nullable=True
    )

    unscheduled_items: Mapped[list | None] = mapped_column(
        JSON,
        nullable=True
    )

    generated_at: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True
    )
    generated_by: Mapped[str] = mapped_column(
        Enum("manual", "ai"),
        nullable=False,
        server_default="manual"
    )

    status: Mapped[str] = mapped_column(
        Enum("upcoming", "active", "completed", "cancelled"),
        nullable=False,
        server_default="upcoming"
    )

    user: Mapped["User"] = relationship(
        back_populates="study_plans"
    )

    items: Mapped[list["StudyPlanItem"]] = relationship(
        back_populates="study_plan",
        cascade="all, delete-orphan",
        passive_deletes=True
    )


# ==========================================
# 6. STUDY PLAN ITEM MODEL
# ==========================================

class StudyPlanItem(TimestampMixin, Base):

    __tablename__ = "study_plan_items"

    __table_args__ = (
        CheckConstraint("end_time > start_time"),
        Index(
            "idx_plan_schedule",
            "plan_id",
            "scheduled_date",
            "start_time"
        ),
    )

    item_id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    plan_id: Mapped[int] = mapped_column(
        ForeignKey(
            "study_plans.plan_id",
            ondelete="CASCADE"
        ),
        nullable=False
    )

    title: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    description: Mapped[str | None] = mapped_column(Text)
    block_type: Mapped[str] = mapped_column(
    Enum("study", "break"),
    nullable=False,
    server_default="study"
)
    category: Mapped[str | None] = mapped_column(
    Enum(
        "academic",
        "career",
        "personal",
        "other",
        "dsa",
        "skills"
    ),
    nullable=True
)
    source: Mapped[str | None] = mapped_column(
    String(50),
    nullable=True
)

    source_id: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True
    )
    score: Mapped[Decimal | None] = mapped_column(
    Numeric(10, 2),
    nullable=True
)
    reason: Mapped[str | None] = mapped_column(
    Text,
    nullable=True
)
    scheduled_date: Mapped[date] = mapped_column(
        Date,
        nullable=False
    )

    start_time: Mapped[time] = mapped_column(
        Time,
        nullable=False
    )

    end_time: Mapped[time] = mapped_column(
        Time,
        nullable=False
    )

    priority: Mapped[str] = mapped_column(
        Enum("low", "medium", "high"),
        nullable=False,
        server_default="medium"
    )

    status: Mapped[str] = mapped_column(
        Enum(
            "pending",
            "in_progress",
            "completed",
            "skipped",
            "cancelled"
        ),
        nullable=False,
        server_default="pending"
    )

    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime
    )

    study_plan: Mapped["StudyPlan"] = relationship(
        back_populates="items"
    )
    # ==========================================
# 7. PRODUCTIVITY SETTINGS MODEL
# ==========================================

class ProductivitySettings(TimestampMixin, Base):

    __tablename__ = "productivity_settings"

    __table_args__ = (
        CheckConstraint(
            "daily_study_goal BETWEEN 1 AND 1440"
        ),
        CheckConstraint(
            "weekly_study_goal BETWEEN 1 AND 10080"
        ),
        CheckConstraint(
            "focus_duration BETWEEN 1 AND 120"
        ),
        CheckConstraint(
            "short_break_duration BETWEEN 1 AND 60"
        ),
        CheckConstraint(
            "long_break_duration BETWEEN 1 AND 120"
        ),
        CheckConstraint(
            "sessions_before_long_break BETWEEN 1 AND 10"
        ),
    )

    settings_id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey(
            "users.user_id",
            ondelete="CASCADE"
        ),
        nullable=False,
        unique=True
    )

    daily_study_goal: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        server_default=text("360")
    )

    weekly_study_goal: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        server_default=text("1800")
    )

    focus_duration: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        server_default=text("25")
    )

    short_break_duration: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        server_default=text("5")
    )

    long_break_duration: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        server_default=text("15")
    )

    sessions_before_long_break: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        server_default=text("4")
    )

    user: Mapped["User"] = relationship(
        back_populates="productivity_settings"
    )