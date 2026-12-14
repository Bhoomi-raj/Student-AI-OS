from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.college import (
    Semester,
    Subject
)
from app.models.college import Attendance


# =====================================
# ATTENDANCE OPERATIONS
# =====================================

def get_attendance_records(
    db: Session,
    semester_id: int,
    user_id: int,
    subject_id: int | None = None
):

    statement = (
        select(Attendance)
        .join(Subject)
        .join(Semester)
        .where(
            Semester.semester_id == semester_id,
            Semester.user_id == user_id
        )
    )

    if subject_id is not None:

        statement = statement.where(
            Attendance.subject_id == subject_id
        )

    statement = statement.order_by(
        Attendance.lecture_date.desc(),
        Attendance.lecture_number.desc()
    )

    return list(db.scalars(statement).all())


def get_attendance_by_id(
    db: Session,
    attendance_id: int,
    user_id: int
):

    statement = (
        select(Attendance)
        .join(Subject)
        .join(Semester)
        .where(
            Attendance.attendance_id == attendance_id,
            Semester.user_id == user_id
        )
    )

    return db.scalar(statement)


def create_attendance(
    db: Session,
    data: dict
):

    attendance = Attendance(**data)

    db.add(attendance)
    db.flush()

    return attendance
from app.models.college import Timetable


# =====================================
# TIMETABLE OPERATIONS
# =====================================

def get_timetable(
    db: Session,
    semester_id: int,
    user_id: int
):

    statement = (
        select(Timetable)
        .join(Subject)
        .join(Semester)
        .where(
            Semester.semester_id == semester_id,
            Semester.user_id == user_id
        )
        .order_by(Timetable.start_time)
    )

    return list(db.scalars(statement).all())


def get_timetable_by_id(
    db: Session,
    timetable_id: int,
    user_id: int
):

    statement = (
        select(Timetable)
        .join(Subject)
        .join(Semester)
        .where(
            Timetable.timetable_id == timetable_id,
            Semester.user_id == user_id
        )
    )

    return db.scalar(statement)


def find_timetable_conflict(
    db: Session,
    semester_id: int,
    user_id: int,
    day_of_week,
    start_time,
    end_time,
    exclude_id: int | None = None
):

    statement = (
        select(Timetable)
        .join(Subject)
        .join(Semester)
        .where(
            Semester.semester_id == semester_id,
            Semester.user_id == user_id,
            Timetable.day_of_week == day_of_week,
            Timetable.start_time < end_time,
            Timetable.end_time > start_time
        )
    )

    if exclude_id is not None:

        statement = statement.where(
            Timetable.timetable_id != exclude_id
        )

    return db.scalar(statement.limit(1))


def create_timetable_entry(
    db: Session,
    data: dict
):

    entry = Timetable(**data)

    db.add(entry)
    db.flush()

    return entry
from app.models.college import Exam, Mark


# =====================================
# EXAM OPERATIONS
# =====================================

def get_exams(
    db: Session,
    semester_id: int,
    user_id: int
):

    statement = (
        select(Exam)
        .join(Subject)
        .join(Semester)
        .where(
            Semester.semester_id == semester_id,
            Semester.user_id == user_id
        )
        .order_by(
            Exam.exam_date,
            Exam.start_time
        )
    )

    return list(db.scalars(statement).all())


def get_exam_by_id(
    db: Session,
    exam_id: int,
    user_id: int
):

    statement = (
        select(Exam)
        .join(Subject)
        .join(Semester)
        .where(
            Exam.exam_id == exam_id,
            Semester.user_id == user_id
        )
    )

    return db.scalar(statement)


def create_exam(
    db: Session,
    data: dict
):

    exam = Exam(**data)

    db.add(exam)
    db.flush()

    return exam


def get_mark_by_exam_id(
    db: Session,
    exam_id: int,
    user_id: int
):

    statement = (
        select(Mark)
        .join(Exam)
        .join(Subject)
        .join(Semester)
        .where(
            Mark.exam_id == exam_id,
            Semester.user_id == user_id
        )
    )

    return db.scalar(statement)
# =====================================
# MARKS OPERATIONS
# =====================================

def get_marks(
    db: Session,
    semester_id: int,
    user_id: int
):

    statement = (
        select(Mark)
        .join(Exam)
        .join(Subject)
        .join(Semester)
        .where(
            Semester.semester_id == semester_id,
            Semester.user_id == user_id
        )
        .order_by(Exam.exam_date.desc())
    )

    return list(db.scalars(statement).all())


def get_mark_by_id(
    db: Session,
    mark_id: int,
    user_id: int
):

    statement = (
        select(Mark)
        .join(Exam)
        .join(Subject)
        .join(Semester)
        .where(
            Mark.mark_id == mark_id,
            Semester.user_id == user_id
        )
    )

    return db.scalar(statement)


def create_mark(
    db: Session,
    data: dict
):

    mark = Mark(**data)

    db.add(mark)
    db.flush()

    return mark
from app.models.college import Assignment


# =====================================
# ASSIGNMENT OPERATIONS
# =====================================

def get_assignments(
    db: Session,
    semester_id: int,
    user_id: int
):

    statement = (
        select(Assignment)
        .join(Subject)
        .join(Semester)
        .where(
            Semester.semester_id == semester_id,
            Semester.user_id == user_id
        )
        .order_by(Assignment.deadline)
    )

    return list(db.scalars(statement).all())


def get_assignment_by_id(
    db: Session,
    assignment_id: int,
    user_id: int
):

    statement = (
        select(Assignment)
        .join(Subject)
        .join(Semester)
        .where(
            Assignment.assignment_id == assignment_id,
            Semester.user_id == user_id
        )
    )

    return db.scalar(statement)


def create_assignment(
    db: Session,
    data: dict
):

    assignment = Assignment(**data)

    db.add(assignment)
    db.flush()

    return assignment

from app.models.college import StudyMaterial


# =====================================
# STUDY MATERIAL OPERATIONS
# =====================================

def get_materials(
    db: Session,
    semester_id: int,
    user_id: int
):

    statement = (
        select(StudyMaterial)
        .join(Subject)
        .join(Semester)
        .where(
            Semester.semester_id == semester_id,
            Semester.user_id == user_id
        )
        .order_by(
            StudyMaterial.is_bookmarked.desc(),
            StudyMaterial.created_at.desc()
        )
    )

    return list(db.scalars(statement).all())


def get_material_by_id(
    db: Session,
    material_id: int,
    user_id: int
):

    statement = (
        select(StudyMaterial)
        .join(Subject)
        .join(Semester)
        .where(
            StudyMaterial.material_id == material_id,
            Semester.user_id == user_id
        )
    )

    return db.scalar(statement)


def create_material(
    db: Session,
    data: dict
):

    material = StudyMaterial(**data)

    db.add(material)
    db.flush()

    return material
# ==============================
# SEMESTER OPERATIONS
# ==============================

def get_semesters(
    db: Session,
    user_id: int
):

    statement = (
        select(Semester)
        .where(Semester.user_id == user_id)
        .order_by(Semester.semester_number)
    )

    return list(db.scalars(statement).all())


def get_semester_by_id(
    db: Session,
    semester_id: int,
    user_id: int
):

    statement = select(Semester).where(
        Semester.semester_id == semester_id,
        Semester.user_id == user_id
    )

    return db.scalar(statement)


def get_semester_by_number(
    db: Session,
    user_id: int,
    semester_number: int
):

    statement = select(Semester).where(
        Semester.user_id == user_id,
        Semester.semester_number == semester_number
    )

    return db.scalar(statement)


def create_semester(
    db: Session,
    user_id: int,
    data: dict
):

    semester = Semester(
        user_id=user_id,
        **data
    )

    db.add(semester)
    db.flush()

    return semester


# ==============================
# SUBJECT OPERATIONS
# ==============================

def get_subjects(
    db: Session,
    semester_id: int,
    user_id: int
):

    statement = (
        select(Subject)
        .join(Semester)
        .where(
            Subject.semester_id == semester_id,
            Semester.user_id == user_id
        )
        .order_by(Subject.subject_name)
    )

    return list(db.scalars(statement).all())


def get_subject_by_id(
    db: Session,
    subject_id: int,
    user_id: int
):

    statement = (
        select(Subject)
        .join(Semester)
        .where(
            Subject.subject_id == subject_id,
            Semester.user_id == user_id
        )
    )

    return db.scalar(statement)


def get_subject_by_code(
    db: Session,
    semester_id: int,
    subject_code: str,
    user_id: int
):

    statement = (
        select(Subject)
        .join(Semester)
        .where(
            Subject.semester_id == semester_id,
            Subject.subject_code == subject_code,
            Semester.user_id == user_id
        )
    )

    return db.scalar(statement)


def create_subject(
    db: Session,
    semester: Semester,
    data: dict
):

    subject = Subject(
        semester=semester,
        **data
    )

    db.add(subject)
    db.flush()

    return subject


# ==============================
# COMMON OPERATIONS
# ==============================

def update_record(
    db: Session,
    record,
    updates: dict
):

    for field, value in updates.items():
        setattr(record, field, value)

    db.flush()

    return record


def delete_record(
    db: Session,
    record
):

    db.delete(record)
    db.flush()