from datetime import date, datetime, time
from decimal import Decimal

from sqlalchemy import (
    Integer, String, Text, Boolean,
    Date, DateTime, Time, Numeric, Enum,
    ForeignKey, UniqueConstraint,
    CheckConstraint, Index, text
)

from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.mixins import TimestampMixin


# 1. Semester

class Semester(TimestampMixin, Base):

    __tablename__ = "semesters"

    __table_args__ = (
        Index("idx_semesters_user_status", "user_id", "status"),
        UniqueConstraint("user_id", "semester_number"),
        CheckConstraint("semester_number > 0"),
        CheckConstraint("end_date >= start_date"),
    )

    semester_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.user_id", ondelete="CASCADE"))
    semester_number: Mapped[int] = mapped_column(Integer)
    academic_year: Mapped[str] = mapped_column(String(20))
    start_date: Mapped[date] = mapped_column(Date)
    end_date: Mapped[date] = mapped_column(Date)

    status: Mapped[str] = mapped_column(
        Enum("upcoming", "ongoing", "completed"),
        server_default="upcoming"
    )

    user: Mapped["User"] = relationship(back_populates="semesters")

    subjects: Mapped[list["Subject"]] = relationship(
        back_populates="semester",
        cascade="all, delete-orphan",
        passive_deletes=True
    )


# 2. Subject

class Subject(TimestampMixin, Base):

    __tablename__ = "subjects"

    __table_args__ = (
        UniqueConstraint("semester_id", "subject_code"),
        CheckConstraint("credits >= 0"),
    )

    subject_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    semester_id: Mapped[int] = mapped_column(ForeignKey("semesters.semester_id", ondelete="CASCADE"))
    subject_name: Mapped[str] = mapped_column(String(255))
    subject_code: Mapped[str] = mapped_column(String(50))
    credits: Mapped[int] = mapped_column(Integer)

    subject_type: Mapped[str] = mapped_column(
        Enum("theory", "practical", "both"),
        server_default="theory"
    )

    teacher_name: Mapped[str | None] = mapped_column(String(255))
    description: Mapped[str | None] = mapped_column(Text)

    semester: Mapped["Semester"] = relationship(back_populates="subjects")

    attendance_records: Mapped[list["Attendance"]] = relationship(
        back_populates="subject",
        cascade="all, delete-orphan",
        passive_deletes=True
    )

    timetable_entries: Mapped[list["Timetable"]] = relationship(
        back_populates="subject",
        cascade="all, delete-orphan",
        passive_deletes=True
    )

    exams: Mapped[list["Exam"]] = relationship(
        back_populates="subject",
        cascade="all, delete-orphan",
        passive_deletes=True
    )

    assignments: Mapped[list["Assignment"]] = relationship(
        back_populates="subject",
        cascade="all, delete-orphan",
        passive_deletes=True
    )

    study_materials: Mapped[list["StudyMaterial"]] = relationship(
        back_populates="subject",
        cascade="all, delete-orphan",
        passive_deletes=True
    )


# 3. Attendance

class Attendance(TimestampMixin, Base):

    __tablename__ = "attendance"

    __table_args__ = (
        UniqueConstraint("subject_id", "lecture_date", "lecture_number"),
        CheckConstraint("lecture_number > 0"),
    )

    attendance_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    subject_id: Mapped[int] = mapped_column(ForeignKey("subjects.subject_id", ondelete="CASCADE"))
    lecture_date: Mapped[date] = mapped_column(Date)

    lecture_number: Mapped[int] = mapped_column(
        Integer, server_default=text("1")
    )

    status: Mapped[str] = mapped_column(
        Enum("present", "absent", "cancelled")
    )

    remarks: Mapped[str | None] = mapped_column(String(255))

    subject: Mapped["Subject"] = relationship(
        back_populates="attendance_records"
    )


# 4. Timetable

class Timetable(TimestampMixin, Base):

    __tablename__ = "timetable"

    __table_args__ = (
        UniqueConstraint("subject_id", "day_of_week", "start_time"),
        CheckConstraint("end_time > start_time"),
    )

    timetable_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    subject_id: Mapped[int] = mapped_column(ForeignKey("subjects.subject_id", ondelete="CASCADE"))

    day_of_week: Mapped[str] = mapped_column(
        Enum(
            "monday", "tuesday", "wednesday",
            "thursday", "friday", "saturday", "sunday"
        )
    )

    start_time: Mapped[time] = mapped_column(Time)
    end_time: Mapped[time] = mapped_column(Time)
    room_number: Mapped[str | None] = mapped_column(String(50))

    lecture_type: Mapped[str] = mapped_column(
        Enum("theory", "practical", "tutorial"),
        server_default="theory"
    )

    subject: Mapped["Subject"] = relationship(
        back_populates="timetable_entries"
    )


# 5. Exam

class Exam(TimestampMixin, Base):

    __tablename__ = "exams"

    __table_args__ = (
        Index("idx_exams_subject_date", "subject_id", "exam_date"),
        CheckConstraint("total_marks > 0"),
        CheckConstraint("passing_marks >= 0"),
        CheckConstraint("passing_marks <= total_marks"),
        CheckConstraint("end_time > start_time"),
    )

    exam_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    subject_id: Mapped[int] = mapped_column(ForeignKey("subjects.subject_id", ondelete="CASCADE"))
    exam_name: Mapped[str] = mapped_column(String(255))

    exam_type: Mapped[str] = mapped_column(
        Enum("quiz", "internal", "mid_sem", "end_sem", "practical", "other")
    )

    exam_date: Mapped[date] = mapped_column(Date)
    start_time: Mapped[time | None] = mapped_column(Time)
    end_time: Mapped[time | None] = mapped_column(Time)
    total_marks: Mapped[Decimal] = mapped_column(Numeric(6, 2))
    passing_marks: Mapped[Decimal | None] = mapped_column(Numeric(6, 2))
    syllabus: Mapped[str | None] = mapped_column(Text)
    room_number: Mapped[str | None] = mapped_column(String(50))

    subject: Mapped["Subject"] = relationship(back_populates="exams")

    mark: Mapped["Mark | None"] = relationship(
        back_populates="exam",
        cascade="all, delete-orphan",
        passive_deletes=True
    )


# 6. Mark

class Mark(TimestampMixin, Base):

    __tablename__ = "marks"

    __table_args__ = (
        CheckConstraint("marks_obtained >= 0"),
    )

    mark_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)

    exam_id: Mapped[int] = mapped_column(
        ForeignKey("exams.exam_id", ondelete="CASCADE"),
        unique=True
    )

    marks_obtained: Mapped[Decimal] = mapped_column(Numeric(6, 2))
    remarks: Mapped[str | None] = mapped_column(Text)

    exam: Mapped["Exam"] = relationship(back_populates="mark")


# 7. Assignment

class Assignment(TimestampMixin, Base):

    __tablename__ = "assignments"

    __table_args__ = (
        Index("idx_assignments_subject_status_deadline", "subject_id", "status", "deadline"),
        CheckConstraint("deadline >= assigned_date"),
        CheckConstraint("total_marks > 0"),
        CheckConstraint("marks_obtained >= 0"),
        CheckConstraint("marks_obtained <= total_marks"),
    )

    assignment_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    subject_id: Mapped[int] = mapped_column(ForeignKey("subjects.subject_id", ondelete="CASCADE"))
    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[str | None] = mapped_column(Text)
    assigned_date: Mapped[date] = mapped_column(Date)
    deadline: Mapped[datetime] = mapped_column(DateTime)

    priority: Mapped[str] = mapped_column(
        Enum("low", "medium", "high"),
        server_default="medium"
    )

    status: Mapped[str] = mapped_column(
        Enum("pending", "in_progress", "completed", "submitted"),
        server_default="pending"
    )

    submitted_at: Mapped[datetime | None] = mapped_column(DateTime)
    total_marks: Mapped[Decimal | None] = mapped_column(Numeric(6, 2))
    marks_obtained: Mapped[Decimal | None] = mapped_column(Numeric(6, 2))

    subject: Mapped["Subject"] = relationship(
        back_populates="assignments"
    )


# 8. Study Material

class StudyMaterial(TimestampMixin, Base):

    __tablename__ = "study_materials"

    __table_args__ = (
        CheckConstraint(
            "resource_url IS NOT NULL OR file_path IS NOT NULL"
        ),
    )

    material_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    subject_id: Mapped[int] = mapped_column(ForeignKey("subjects.subject_id", ondelete="CASCADE"))
    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[str | None] = mapped_column(Text)

    material_type: Mapped[str] = mapped_column(
        Enum("notes", "pdf", "video", "book", "website", "presentation", "other")
    )

    resource_url: Mapped[str | None] = mapped_column(Text)
    file_path: Mapped[str | None] = mapped_column(String(500))

    is_bookmarked: Mapped[bool] = mapped_column(
        Boolean, server_default=text("0")
    )

    subject: Mapped["Subject"] = relationship(
        back_populates="study_materials"
    )
