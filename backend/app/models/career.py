
from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import (
    Integer, String, Text, Boolean,
    Date, DateTime, Numeric, Enum, JSON,
    ForeignKey, UniqueConstraint,
    CheckConstraint, text,CHAR
)

from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.mixins import TimestampMixin


# ==========================================
# 1. CAREER GOAL
# ==========================================

class CareerGoal(TimestampMixin, Base):

    __tablename__ = "career_goals"

    __table_args__ = (
        CheckConstraint("expected_annual_salary > 0"),
        CheckConstraint("expected_monthly_stipend > 0"),
    )

    career_goal_id: Mapped[int] = mapped_column(
        Integer, primary_key=True, autoincrement=True
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.user_id", ondelete="CASCADE")
    )

    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[str | None] = mapped_column(Text)

    target_role: Mapped[str] = mapped_column(String(150))
    target_company: Mapped[str | None] = mapped_column(String(255))
    preferred_location: Mapped[str | None] = mapped_column(String(255))

    employment_type: Mapped[str] = mapped_column(
        Enum("internship", "full_time", "part_time", "freelance")
    )

    expected_annual_salary: Mapped[Decimal | None] = mapped_column(
        Numeric(12, 2)
    )

    expected_monthly_stipend: Mapped[Decimal | None] = mapped_column(
        Numeric(12, 2)
    )

    currency: Mapped[str] = mapped_column(
    CHAR(3), server_default="INR"
)

    target_date: Mapped[date | None] = mapped_column(Date)

    priority: Mapped[str] = mapped_column(
        Enum("low", "medium", "high"),
        server_default="medium"
    )

    status: Mapped[str] = mapped_column(
        Enum("pending", "in_progress", "achieved", "cancelled"),
        server_default="pending"
    )

    achieved_at: Mapped[datetime | None] = mapped_column(DateTime)

    user: Mapped["User"] = relationship(
        back_populates="career_goals"
    )

    roadmaps: Mapped[list["Roadmap"]] = relationship(
        back_populates="career_goal",
        passive_deletes=True
    )


# ==========================================
# 2. SKILL
# ==========================================

class Skill(TimestampMixin, Base):

    __tablename__ = "skills"

    skill_id: Mapped[int] = mapped_column(
        Integer, primary_key=True, autoincrement=True
    )

    skill_name: Mapped[str] = mapped_column(
        String(150), unique=True
    )

    category: Mapped[str] = mapped_column(
        Enum(
            "programming",
            "dsa",
            "frontend",
            "backend",
            "database",
            "ai_ml",
            "cloud",
            "devops",
            "system_design",
            "core_cs",
            "soft_skills",
            "other"
        )
    )

    description: Mapped[str | None] = mapped_column(Text)

    is_active: Mapped[bool] = mapped_column(
        Boolean, server_default=text("1")
    )

    student_skills: Mapped[list["StudentSkill"]] = relationship(
        back_populates="skill",
        passive_deletes="all"
    )

    roadmap_steps: Mapped[list["RoadmapStep"]] = relationship(
        back_populates="skill",
        passive_deletes=True
    )

    resources: Mapped[list["Resource"]] = relationship(
        back_populates="skill",
        passive_deletes=True
    )


# ==========================================
# 3. STUDENT SKILL
# ==========================================

class StudentSkill(TimestampMixin, Base):

    __tablename__ = "student_skills"

    __table_args__ = (
        UniqueConstraint("user_id", "skill_id"),
        CheckConstraint("progress_percentage BETWEEN 0 AND 100"),
        CheckConstraint("experience_months >= 0"),
        CheckConstraint("confidence_rating BETWEEN 1 AND 5"),
    )

    student_skill_id: Mapped[int] = mapped_column(
        Integer, primary_key=True, autoincrement=True
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.user_id", ondelete="CASCADE")
    )

    skill_id: Mapped[int] = mapped_column(
        ForeignKey("skills.skill_id", ondelete="RESTRICT")
    )

    proficiency_level: Mapped[str] = mapped_column(
        Enum("beginner", "intermediate", "advanced", "expert"),
        server_default="beginner"
    )

    progress_percentage: Mapped[Decimal] = mapped_column(
        Numeric(5, 2), server_default=text("0")
    )

    experience_months: Mapped[int] = mapped_column(
        Integer, server_default=text("0")
    )

    confidence_rating: Mapped[int | None] = mapped_column(Integer)

    status: Mapped[str] = mapped_column(
        Enum("not_started", "learning", "completed", "needs_revision"),
        server_default="not_started"
    )

    is_target_skill: Mapped[bool] = mapped_column(
        Boolean, server_default=text("0")
    )

    last_practiced_at: Mapped[datetime | None] = mapped_column(DateTime)
    notes: Mapped[str | None] = mapped_column(Text)

    user: Mapped["User"] = relationship(
        back_populates="student_skills"
    )

    skill: Mapped["Skill"] = relationship(
        back_populates="student_skills"
    )


# ==========================================
# 4. ROADMAP
# ==========================================

class Roadmap(TimestampMixin, Base):

    __tablename__ = "roadmaps"

    __table_args__ = (
        CheckConstraint("target_date >= start_date"),
    )

    roadmap_id: Mapped[int] = mapped_column(
        Integer, primary_key=True, autoincrement=True
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.user_id", ondelete="CASCADE")
    )

    career_goal_id: Mapped[int | None] = mapped_column(
        ForeignKey(
            "career_goals.career_goal_id",
            ondelete="SET NULL"
        )
    )

    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[str | None] = mapped_column(Text)

    difficulty_level: Mapped[str] = mapped_column(
        Enum("beginner", "intermediate", "advanced"),
        server_default="beginner"
    )

    start_date: Mapped[date] = mapped_column(Date)
    target_date: Mapped[date | None] = mapped_column(Date)

    generated_by: Mapped[str] = mapped_column(
        Enum("manual", "ai"),
        server_default="manual"
    )

    status: Mapped[str] = mapped_column(
        Enum("pending", "in_progress", "completed", "cancelled"),
        server_default="pending"
    )

    completed_at: Mapped[datetime | None] = mapped_column(DateTime)

    user: Mapped["User"] = relationship(
        back_populates="roadmaps"
    )

    career_goal: Mapped["CareerGoal | None"] = relationship(
        back_populates="roadmaps"
    )

    steps: Mapped[list["RoadmapStep"]] = relationship(
        back_populates="roadmap",
        cascade="all, delete-orphan",
        passive_deletes=True,
        order_by="RoadmapStep.step_number"
    )


# ==========================================
# 5. ROADMAP STEP
# ==========================================

class RoadmapStep(TimestampMixin, Base):

    __tablename__ = "roadmap_steps"

    __table_args__ = (
        UniqueConstraint("roadmap_id", "step_number"),
        CheckConstraint("step_number > 0"),
        CheckConstraint("estimated_hours > 0"),
        CheckConstraint("target_date >= start_date"),
    )

    step_id: Mapped[int] = mapped_column(
        Integer, primary_key=True, autoincrement=True
    )

    roadmap_id: Mapped[int] = mapped_column(
        ForeignKey("roadmaps.roadmap_id", ondelete="CASCADE")
    )

    skill_id: Mapped[int | None] = mapped_column(
        ForeignKey("skills.skill_id", ondelete="SET NULL")
    )

    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[str | None] = mapped_column(Text)

    step_number: Mapped[int] = mapped_column(Integer)

    estimated_hours: Mapped[Decimal | None] = mapped_column(
        Numeric(8, 2)
    )

    start_date: Mapped[date | None] = mapped_column(Date)
    target_date: Mapped[date | None] = mapped_column(Date)

    priority: Mapped[str] = mapped_column(
        Enum("low", "medium", "high"),
        server_default="medium"
    )

    status: Mapped[str] = mapped_column(
        Enum("pending", "in_progress", "completed", "skipped"),
        server_default="pending"
    )

    completed_at: Mapped[datetime | None] = mapped_column(DateTime)

    roadmap: Mapped["Roadmap"] = relationship(
        back_populates="steps"
    )

    skill: Mapped["Skill | None"] = relationship(
        back_populates="roadmap_steps"
    )


# ==========================================
# 6. PROJECT
# ==========================================

class Project(TimestampMixin, Base):

    __tablename__ = "projects"

    __table_args__ = (
        CheckConstraint("progress_percentage BETWEEN 0 AND 100"),
        CheckConstraint("target_date >= start_date"),
    )

    project_id: Mapped[int] = mapped_column(
        Integer, primary_key=True, autoincrement=True
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.user_id", ondelete="CASCADE")
    )

    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[str | None] = mapped_column(Text)

    project_type: Mapped[str] = mapped_column(
        Enum(
            "personal",
            "academic",
            "hackathon",
            "internship",
            "freelance",
            "open_source"
        ),
        server_default="personal"
    )

    technology_stack: Mapped[list[str] | None] = mapped_column(
        JSON(none_as_null=True)
    )

    github_url: Mapped[str | None] = mapped_column(String(500))
    deployment_url: Mapped[str | None] = mapped_column(String(500))
    documentation_url: Mapped[str | None] = mapped_column(String(500))

    start_date: Mapped[date | None] = mapped_column(Date)
    target_date: Mapped[date | None] = mapped_column(Date)

    progress_percentage: Mapped[Decimal] = mapped_column(
        Numeric(5, 2), server_default=text("0")
    )

    status: Mapped[str] = mapped_column(
        Enum(
            "planned",
            "in_progress",
            "completed",
            "on_hold",
            "cancelled"
        ),
        server_default="planned"
    )

    is_portfolio_project: Mapped[bool] = mapped_column(
        Boolean, server_default=text("0")
    )

    completed_at: Mapped[datetime | None] = mapped_column(DateTime)

    user: Mapped["User"] = relationship(
        back_populates="projects"
    )


# ==========================================
# 7. RESOURCE
# ==========================================

class Resource(TimestampMixin, Base):

    __tablename__ = "resources"

    __table_args__ = (
        CheckConstraint("estimated_hours > 0"),
        CheckConstraint("progress_percentage BETWEEN 0 AND 100"),
    )

    resource_id: Mapped[int] = mapped_column(
        Integer, primary_key=True, autoincrement=True
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.user_id", ondelete="CASCADE")
    )

    skill_id: Mapped[int | None] = mapped_column(
        ForeignKey("skills.skill_id", ondelete="SET NULL")
    )

    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[str | None] = mapped_column(Text)

    resource_type: Mapped[str] = mapped_column(
        Enum(
            "course",
            "video",
            "article",
            "book",
            "documentation",
            "coding_sheet",
            "practice_platform",
            "other"
        )
    )

    resource_url: Mapped[str] = mapped_column(Text)

    difficulty_level: Mapped[str] = mapped_column(
        Enum("beginner", "intermediate", "advanced", "all_levels"),
        server_default="all_levels"
    )

    estimated_hours: Mapped[Decimal | None] = mapped_column(
        Numeric(8, 2)
    )

    is_free: Mapped[bool] = mapped_column(
        Boolean, server_default=text("1")
    )

    is_bookmarked: Mapped[bool] = mapped_column(
        Boolean, server_default=text("0")
    )

    progress_percentage: Mapped[Decimal] = mapped_column(
        Numeric(5, 2), server_default=text("0")
    )

    status: Mapped[str] = mapped_column(
        Enum("not_started", "in_progress", "completed"),
        server_default="not_started"
    )

    completed_at: Mapped[datetime | None] = mapped_column(DateTime)
    notes: Mapped[str | None] = mapped_column(Text)

    user: Mapped["User"] = relationship(
        back_populates="resources"
    )

    skill: Mapped["Skill | None"] = relationship(
        back_populates="resources"
    )
