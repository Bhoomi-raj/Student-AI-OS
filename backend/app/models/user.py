
from sqlalchemy import (
    Integer,
    String,
    Boolean,
    ForeignKey,
    CheckConstraint,
    text
)

from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.mixins import TimestampMixin


class User(TimestampMixin, Base):

    __tablename__ = "users"

    user_id: Mapped[int] = mapped_column(
        Integer, primary_key=True, autoincrement=True
    )

    email: Mapped[str] = mapped_column(
        String(255), unique=True, nullable=False
    )

    password_hash: Mapped[str] = mapped_column(
        String(255), nullable=False
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        server_default=text("1")
    )

    # ==========================================
    # USER PROFILE
    # ==========================================

    profile: Mapped["StudentProfile | None"] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
        passive_deletes=True
    )

    # ==========================================
    # COLLEGE OS
    # ==========================================

    semesters: Mapped[list["Semester"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
        passive_deletes=True
    )

    # ==========================================
    # PRODUCTIVITY OS
    # ==========================================

    tasks: Mapped[list["Task"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
        passive_deletes=True
    )

    goals: Mapped[list["Goal"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
        passive_deletes=True
    )

    reminders: Mapped[list["Reminder"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
        passive_deletes=True
    )

    study_sessions: Mapped[list["StudySession"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
        passive_deletes=True
    )

    study_plans: Mapped[list["StudyPlan"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
        passive_deletes=True
    )
    productivity_settings: Mapped["ProductivitySettings | None"] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
        passive_deletes=True,
        uselist=False
    )
    # ==========================================
    # CAREER OS
    # ==========================================

    career_goals: Mapped[list["CareerGoal"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
        passive_deletes=True
    )

    student_skills: Mapped[list["StudentSkill"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
        passive_deletes=True
    )

    roadmaps: Mapped[list["Roadmap"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
        passive_deletes=True
    )

    projects: Mapped[list["Project"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
        passive_deletes=True
    )

    resources: Mapped[list["Resource"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
        passive_deletes=True
    )

    # ==========================================
    # AI INTELLIGENCE
    # ==========================================

    ai_recommendations: Mapped[list["AIRecommendation"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
        passive_deletes=True
    )

    ai_conversations: Mapped[list["AIConversation"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
        passive_deletes=True
    )


# ==========================================
# STUDENT PROFILE
# ==========================================

class StudentProfile(TimestampMixin, Base):

    __tablename__ = "student_profiles"

    __table_args__ = (
        CheckConstraint("current_semester > 0"),
    )

    profile_id: Mapped[int] = mapped_column(
        Integer, primary_key=True, autoincrement=True
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.user_id", ondelete="CASCADE"),
        unique=True,
        nullable=False
    )

    full_name: Mapped[str] = mapped_column(
        String(255), nullable=False
    )

    college_name: Mapped[str] = mapped_column(
        String(255), nullable=False
    )

    degree: Mapped[str] = mapped_column(
        String(100), nullable=False
    )

    branch: Mapped[str] = mapped_column(
        String(100), nullable=False
    )

    current_semester: Mapped[int] = mapped_column(
        Integer, nullable=False
    )

    graduation_year: Mapped[int] = mapped_column(
        Integer, nullable=False
    )

    user: Mapped["User"] = relationship(
        back_populates="profile"
    )
