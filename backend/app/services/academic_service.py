from fastapi import HTTPException
from pydantic import ValidationError
from sqlalchemy import select, func
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from app.models.college import Attendance

from app.repositories import academic_repository as repo

from app.schemas.semester import (
    SemesterCreate,
    SemesterUpdate
)

from app.schemas.subject import (
    SubjectCreate,
    SubjectUpdate,
    SubjectResponse
)
from app.schemas.attendance import (
    AttendanceCreate,
    AttendanceUpdate
)


# =====================================
# ATTENDANCE MANAGEMENT
# =====================================

def require_attendance(
    db: Session,
    attendance_id: int,
    user_id: int
):

    attendance = repo.get_attendance_by_id(
        db,
        attendance_id,
        user_id
    )

    if attendance is None:

        raise HTTPException(
            status_code=404,
            detail="Attendance record not found"
        )

    return attendance


def validate_lecture_date(
    semester,
    lecture_date
):

    if not (
        semester.start_date
        <= lecture_date
        <= semester.end_date
    ):

        raise HTTPException(
            status_code=422,
            detail="Lecture date is outside semester dates"
        )


def list_attendance(
    db: Session,
    user_id: int,
    semester_id: int,
    subject_id: int | None = None
):

    require_semester(
        db,
        semester_id,
        user_id
    )

    if subject_id is not None:

        subject = require_subject(
            db,
            subject_id,
            user_id
        )

        if subject.semester_id != semester_id:

            raise HTTPException(
                status_code=422,
                detail="Subject does not belong to semester"
            )

    return repo.get_attendance_records(
        db,
        semester_id,
        user_id,
        subject_id
    )


def create_attendance(
    db: Session,
    user_id: int,
    data: AttendanceCreate
):

    def operation():

        subject = require_subject(
            db,
            data.subject_id,
            user_id
        )

        ensure_semester_editable(
            subject.semester
        )

        validate_lecture_date(
            subject.semester,
            data.lecture_date
        )

        return repo.create_attendance(
            db,
            data.model_dump()
        )

    return execute_transaction(db, operation)


def update_attendance(
    db: Session,
    user_id: int,
    attendance_id: int,
    data: AttendanceUpdate
):

    def operation():

        attendance = require_attendance(
            db,
            attendance_id,
            user_id
        )

        semester = attendance.subject.semester

        ensure_semester_editable(semester)

        updates = data.model_dump(
            exclude_unset=True
        )

        updates = {
            field: value
            for field, value in updates.items()
            if value is not None or field == "remarks"
        }

        lecture_date = updates.get(
            "lecture_date",
            attendance.lecture_date
        )

        validate_lecture_date(
            semester,
            lecture_date
        )

        return repo.update_record(
            db,
            attendance,
            updates
        )

    return execute_transaction(db, operation)


def delete_attendance(
    db: Session,
    user_id: int,
    attendance_id: int
):

    def operation():

        attendance = require_attendance(
            db,
            attendance_id,
            user_id
        )

        ensure_semester_editable(
            attendance.subject.semester
        )

        repo.delete_record(
            db,
            attendance
        )

    return execute_transaction(db, operation)
from app.schemas.timetable import (
    TimetableCreate,
    TimetableUpdate
)


# =====================================
# TIMETABLE MANAGEMENT
# =====================================

def require_timetable_entry(
    db: Session,
    timetable_id: int,
    user_id: int
):

    entry = repo.get_timetable_by_id(
        db,
        timetable_id,
        user_id
    )

    if entry is None:

        raise HTTPException(
            status_code=404,
            detail="Timetable entry not found"
        )

    return entry


def validate_timetable_slot(
    db: Session,
    semester_id: int,
    user_id: int,
    day_of_week,
    start_time,
    end_time,
    exclude_id: int | None = None
):

    if (
        start_time.tzinfo is not None
        or end_time.tzinfo is not None
    ):

        raise HTTPException(
            status_code=422,
            detail="Use local time without timezone"
        )

    if end_time <= start_time:

        raise HTTPException(
            status_code=422,
            detail="End time must be after start time"
        )

    conflict = repo.find_timetable_conflict(
        db,
        semester_id,
        user_id,
        day_of_week,
        start_time,
        end_time,
        exclude_id
    )

    if conflict:

        raise HTTPException(
            status_code=409,
            detail="Class timing conflicts with another class"
        )


def list_timetable(
    db: Session,
    user_id: int,
    semester_id: int
):

    require_semester(
        db,
        semester_id,
        user_id
    )

    entries = repo.get_timetable(
        db,
        semester_id,
        user_id
    )

    day_order = {
        "monday": 0,
        "tuesday": 1,
        "wednesday": 2,
        "thursday": 3,
        "friday": 4,
        "saturday": 5,
        "sunday": 6
    }

    return sorted(
        entries,
        key=lambda entry: (
            day_order[entry.day_of_week],
            entry.start_time
        )
    )


def create_timetable_entry(
    db: Session,
    user_id: int,
    data: TimetableCreate
):

    def operation():

        subject = require_subject(
            db,
            data.subject_id,
            user_id
        )

        ensure_semester_editable(
            subject.semester
        )

        validate_timetable_slot(
            db,
            subject.semester_id,
            user_id,
            data.day_of_week,
            data.start_time,
            data.end_time
        )

        return repo.create_timetable_entry(
            db,
            data.model_dump()
        )

    return execute_transaction(db, operation)


def update_timetable_entry(
    db: Session,
    user_id: int,
    timetable_id: int,
    data: TimetableUpdate
):

    def operation():

        entry = require_timetable_entry(
            db,
            timetable_id,
            user_id
        )

        ensure_semester_editable(
            entry.subject.semester
        )

        updates = data.model_dump(
            exclude_unset=True
        )

        updates = {
            field: value
            for field, value in updates.items()
            if value is not None or field == "room_number"
        }

        day = updates.get(
            "day_of_week",
            entry.day_of_week
        )

        start = updates.get(
            "start_time",
            entry.start_time
        )

        end = updates.get(
            "end_time",
            entry.end_time
        )

        validate_timetable_slot(
            db,
            entry.subject.semester_id,
            user_id,
            day,
            start,
            end,
            timetable_id
        )

        return repo.update_record(
            db,
            entry,
            updates
        )

    return execute_transaction(db, operation)


def delete_timetable_entry(
    db: Session,
    user_id: int,
    timetable_id: int
):

    def operation():

        entry = require_timetable_entry(
            db,
            timetable_id,
            user_id
        )

        ensure_semester_editable(
            entry.subject.semester
        )

        repo.delete_record(db, entry)

    return execute_transaction(db, operation)

from app.schemas.exam import (
    ExamBase,
    ExamCreate,
    ExamUpdate
)


# =====================================
# EXAM MANAGEMENT
# =====================================

def require_exam(
    db: Session,
    exam_id: int,
    user_id: int
):

    exam = repo.get_exam_by_id(
        db,
        exam_id,
        user_id
    )

    if exam is None:
        raise HTTPException(
            status_code=404,
            detail="Exam not found"
        )

    return exam


def validate_exam_date(
    semester,
    exam_date
):

    if not (
        semester.start_date
        <= exam_date
        <= semester.end_date
    ):
        raise HTTPException(
            status_code=422,
            detail="Exam date is outside semester dates"
        )


def list_exams(
    db: Session,
    user_id: int,
    semester_id: int
):

    require_semester(
        db,
        semester_id,
        user_id
    )

    return repo.get_exams(
        db,
        semester_id,
        user_id
    )


def create_exam(
    db: Session,
    user_id: int,
    data: ExamCreate
):

    def operation():

        subject = require_subject(
            db,
            data.subject_id,
            user_id
        )

        ensure_semester_editable(
            subject.semester
        )

        validate_exam_date(
            subject.semester,
            data.exam_date
        )

        return repo.create_exam(
            db,
            data.model_dump()
        )

    return execute_transaction(db, operation)


def update_exam(
    db: Session,
    user_id: int,
    exam_id: int,
    data: ExamUpdate
):

    def operation():

        exam = require_exam(
            db,
            exam_id,
            user_id
        )

        ensure_semester_editable(
            exam.subject.semester
        )

        updates = data.model_dump(
            exclude_unset=True
        )

        nullable_fields = {
            "start_time",
            "end_time",
            "passing_marks",
            "syllabus",
            "room_number"
        }

        updates = {
            field: value
            for field, value in updates.items()
            if value is not None
            or field in nullable_fields
        }

        merged = {
            field: getattr(exam, field)
            for field in ExamBase.model_fields
        }

        merged.update(updates)

        try:
            validated = ExamBase.model_validate(merged)

        except ValidationError as exc:
            print("EXAM VALIDATION ERROR:", exc)

            raise HTTPException(
                status_code=422,
                detail=exc.errors(
                    include_context=False,
                    include_input=False,
                    include_url=False
                )
            ) from exc

        validate_exam_date(
            exam.subject.semester,
            validated.exam_date
        )

        existing_mark = repo.get_mark_by_exam_id(
            db,
            exam_id,
            user_id
        )

        if (
            existing_mark is not None
            and existing_mark.marks_obtained
            > validated.total_marks
        ):
            raise HTTPException(
                status_code=409,
                detail=(
                    "Total marks cannot be lower "
                    "than recorded obtained marks"
                )
            )

        return repo.update_record(
            db,
            exam,
            updates
        )

    return execute_transaction(db, operation)


def delete_exam(
    db: Session,
    user_id: int,
    exam_id: int
):

    def operation():

        exam = require_exam(
            db,
            exam_id,
            user_id
        )

        ensure_semester_editable(
            exam.subject.semester
        )

        repo.delete_record(db, exam)

    return execute_transaction(db, operation)
from app.schemas.mark import (
    MarkCreate,
    MarkUpdate,
    MarkResponse
)


# =====================================
# MARKS MANAGEMENT
# =====================================

def require_mark(
    db: Session,
    mark_id: int,
    user_id: int
):

    mark = repo.get_mark_by_id(
        db,
        mark_id,
        user_id
    )

    if mark is None:
        raise HTTPException(
            status_code=404,
            detail="Marks record not found"
        )

    return mark


def validate_marks(
    marks_obtained,
    total_marks
):

    if marks_obtained < 0:
        raise HTTPException(
            status_code=422,
            detail="Obtained marks cannot be negative"
        )

    if marks_obtained > total_marks:
        raise HTTPException(
            status_code=422,
            detail="Obtained marks cannot exceed total marks"
        )


def build_mark_response(mark):

    exam = mark.exam
    subject = exam.subject

    percentage = round(
        float(
            mark.marks_obtained
            / exam.total_marks
            * 100
        ),
        2
    )

    if exam.passing_marks is None:

        result = "not_configured"

    elif mark.marks_obtained >= exam.passing_marks:

        result = "pass"

    else:

        result = "fail"

    return MarkResponse(
        mark_id=mark.mark_id,
        exam_id=exam.exam_id,
        subject_id=subject.subject_id,
        subject_name=subject.subject_name,
        exam_name=exam.exam_name,
        marks_obtained=mark.marks_obtained,
        total_marks=exam.total_marks,
        passing_marks=exam.passing_marks,
        percentage=percentage,
        result=result,
        remarks=mark.remarks
    )


def list_marks(
    db: Session,
    user_id: int,
    semester_id: int
):

    require_semester(
        db,
        semester_id,
        user_id
    )

    marks = repo.get_marks(
        db,
        semester_id,
        user_id
    )

    return [
        build_mark_response(mark)
        for mark in marks
    ]


def get_mark(
    db: Session,
    user_id: int,
    mark_id: int
):

    mark = require_mark(
        db,
        mark_id,
        user_id
    )

    return build_mark_response(mark)


def create_mark(
    db: Session,
    user_id: int,
    data: MarkCreate
):

    def operation():

        exam = require_exam(
            db,
            data.exam_id,
            user_id
        )

        ensure_semester_editable(
            exam.subject.semester
        )

        existing = repo.get_mark_by_exam_id(
            db,
            data.exam_id,
            user_id
        )

        if existing:
            raise HTTPException(
                status_code=409,
                detail="Marks already recorded for this exam"
            )

        validate_marks(
            data.marks_obtained,
            exam.total_marks
        )

        mark = repo.create_mark(
            db,
            data.model_dump()
        )

        return build_mark_response(mark)

    return execute_transaction(db, operation)


def update_mark(
    db: Session,
    user_id: int,
    mark_id: int,
    data: MarkUpdate
):

    def operation():

        mark = require_mark(
            db,
            mark_id,
            user_id
        )

        ensure_semester_editable(
            mark.exam.subject.semester
        )

        updates = data.model_dump(
            exclude_unset=True
        )

        updates = {
            field: value
            for field, value in updates.items()
            if value is not None
            or field == "remarks"
        }

        marks_obtained = updates.get(
            "marks_obtained",
            mark.marks_obtained
        )

        validate_marks(
            marks_obtained,
            mark.exam.total_marks
        )

        mark = repo.update_record(
            db,
            mark,
            updates
        )

        return build_mark_response(mark)

    return execute_transaction(db, operation)


def delete_mark(
    db: Session,
    user_id: int,
    mark_id: int
):

    def operation():

        mark = require_mark(
            db,
            mark_id,
            user_id
        )

        ensure_semester_editable(
            mark.exam.subject.semester
        )

        repo.delete_record(db, mark)

    return execute_transaction(db, operation)
from datetime import datetime

from app.schemas.assignment import (
    AssignmentBase,
    AssignmentCreate,
    AssignmentUpdate,
    AssignmentResponse
)


# =====================================
# ASSIGNMENT MANAGEMENT
# =====================================

def require_assignment(
    db: Session,
    assignment_id: int,
    user_id: int
):

    assignment = repo.get_assignment_by_id(
        db,
        assignment_id,
        user_id
    )

    if assignment is None:

        raise HTTPException(
            status_code=404,
            detail="Assignment not found"
        )

    return assignment


def build_assignment_response(assignment):

    is_overdue = (
        assignment.deadline < datetime.now()
        and assignment.status in {
            "pending",
            "in_progress"
        }
    )

    response = AssignmentResponse.model_validate(
        assignment
    )

    return response.model_copy(
        update={
            "is_overdue": is_overdue
        }
    )


def validate_assignment_dates(
    semester,
    assigned_date
):

    if not (
        semester.start_date
        <= assigned_date
        <= semester.end_date
    ):

        raise HTTPException(
            status_code=422,
            detail="Assigned date is outside semester dates"
        )


def list_assignments(
    db: Session,
    user_id: int,
    semester_id: int
):

    require_semester(
        db,
        semester_id,
        user_id
    )

    assignments = repo.get_assignments(
        db,
        semester_id,
        user_id
    )

    return [
        build_assignment_response(assignment)
        for assignment in assignments
    ]


def get_assignment(
    db: Session,
    user_id: int,
    assignment_id: int
):

    assignment = require_assignment(
        db,
        assignment_id,
        user_id
    )

    return build_assignment_response(
        assignment
    )


def create_assignment(
    db: Session,
    user_id: int,
    data: AssignmentCreate
):

    def operation():

        subject = require_subject(
            db,
            data.subject_id,
            user_id
        )

        ensure_semester_editable(
            subject.semester
        )

        validate_assignment_dates(
            subject.semester,
            data.assigned_date
        )

        values = data.model_dump()

        if (
            values["status"] == "submitted"
            and values["submitted_at"] is None
        ):

            values["submitted_at"] = datetime.now()

        try:

            AssignmentBase.model_validate({
                key: value
                for key, value in values.items()
                if key != "subject_id"
            })

        except ValidationError:

            raise HTTPException(
                status_code=422,
                detail="Invalid assignment data"
            )

        assignment = repo.create_assignment(
            db,
            values
        )

        return build_assignment_response(
            assignment
        )

    return execute_transaction(db, operation)


def update_assignment(
    db: Session,
    user_id: int,
    assignment_id: int,
    data: AssignmentUpdate
):

    def operation():

        assignment = require_assignment(
            db,
            assignment_id,
            user_id
        )

        ensure_semester_editable(
            assignment.subject.semester
        )

        updates = data.model_dump(
            exclude_unset=True
        )

        nullable_fields = {
            "description",
            "submitted_at",
            "total_marks",
            "marks_obtained"
        }

        updates = {
            field: value
            for field, value in updates.items()
            if value is not None
            or field in nullable_fields
        }

        new_status = updates.get(
            "status",
            assignment.status
        )

        if new_status == "submitted":

            submitted_at = updates.get(
                "submitted_at",
                assignment.submitted_at
            )

            if submitted_at is None:

                updates["submitted_at"] = datetime.now()

        elif "status" in updates:

            updates["submitted_at"] = None

        merged = {
            field: getattr(assignment, field)
            for field in AssignmentBase.model_fields
        }

        merged.update(updates)

        try:

            validated = AssignmentBase.model_validate(
                merged
            )

        except ValidationError:

            raise HTTPException(
                status_code=422,
                detail="Invalid assignment dates or marks"
            )

        validate_assignment_dates(
            assignment.subject.semester,
            validated.assigned_date
        )

        assignment = repo.update_record(
            db,
            assignment,
            updates
        )

        return build_assignment_response(
            assignment
        )

    return execute_transaction(db, operation)


def update_assignment_status(
    db: Session,
    user_id: int,
    assignment_id: int,
    status: str
):

    return update_assignment(
        db,
        user_id,
        assignment_id,
        AssignmentUpdate(status=status)
    )


def delete_assignment(
    db: Session,
    user_id: int,
    assignment_id: int
):

    def operation():

        assignment = require_assignment(
            db,
            assignment_id,
            user_id
        )

        ensure_semester_editable(
            assignment.subject.semester
        )

        repo.delete_record(
            db,
            assignment
        )

    return execute_transaction(db, operation)

# =====================================
# COMMON HELPERS
# =====================================

def require_semester(
    db: Session,
    semester_id: int,
    user_id: int
):

    semester = repo.get_semester_by_id(
        db, semester_id, user_id
    )

    if semester is None:
        raise HTTPException(
            status_code=404,
            detail="Semester not found"
        )

    return semester


def require_subject(
    db: Session,
    subject_id: int,
    user_id: int
):

    subject = repo.get_subject_by_id(
        db, subject_id, user_id
    )

    if subject is None:
        raise HTTPException(
            status_code=404,
            detail="Subject not found"
        )

    return subject


def ensure_semester_editable(semester):

    if semester.status == "completed":
        raise HTTPException(
            status_code=409,
            detail="Completed semester cannot be modified"
        )


def execute_transaction(
    db: Session,
    operation
):

    try:

        result = operation()

        db.commit()

        return result

    except HTTPException:

        db.rollback()
        raise

    except IntegrityError:

        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Record conflicts with existing data"
        )

    except SQLAlchemyError:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Database operation failed"
        )


def ensure_no_ongoing_semester(
    db: Session,
    user_id: int,
    exclude_id: int | None = None
):

    semesters = repo.get_semesters(db, user_id)

    for semester in semesters:

        if (
            semester.status == "ongoing"
            and semester.semester_id != exclude_id
        ):
            raise HTTPException(
                status_code=409,
                detail="Another semester is already ongoing"
            )


# =====================================
# SEMESTER MANAGEMENT
# =====================================

def list_semesters(
    db: Session,
    user_id: int
):

    return repo.get_semesters(db, user_id)


def create_semester(
    db: Session,
    user_id: int,
    data: SemesterCreate
):

    def operation():

        existing = repo.get_semester_by_number(
            db,
            user_id,
            data.semester_number
        )

        if existing:
            raise HTTPException(
                status_code=409,
                detail="Semester already exists"
            )

        if data.status == "ongoing":
            ensure_no_ongoing_semester(db, user_id)

        return repo.create_semester(
            db,
            user_id,
            data.model_dump()
        )

    return execute_transaction(db, operation)


def update_semester(
    db: Session,
    user_id: int,
    semester_id: int,
    data: SemesterUpdate
):

    def operation():

        semester = require_semester(
            db, semester_id, user_id
        )

        ensure_semester_editable(semester)

        updates = data.model_dump(
            exclude_unset=True,
            exclude_none=True
        )

        start_date = updates.get(
            "start_date",
            semester.start_date
        )

        end_date = updates.get(
            "end_date",
            semester.end_date
        )

        if end_date < start_date:
            raise HTTPException(
                status_code=422,
                detail="Invalid semester date range"
            )

        if updates.get("status") == "ongoing":
            ensure_no_ongoing_semester(
                db, user_id, semester_id
            )

        return repo.update_record(
            db, semester, updates
        )

    return execute_transaction(db, operation)


def activate_semester(
    db: Session,
    user_id: int,
    semester_id: int
):

    def operation():

        semester = require_semester(
            db, semester_id, user_id
        )

        ensure_semester_editable(semester)

        ensure_no_ongoing_semester(
            db, user_id, semester_id
        )

        return repo.update_record(
            db,
            semester,
            {"status": "ongoing"}
        )

    return execute_transaction(db, operation)


def finalize_semester(
    db: Session,
    user_id: int,
    semester_id: int
):

    def operation():

        semester = require_semester(
            db, semester_id, user_id
        )

        if semester.status != "ongoing":
            raise HTTPException(
                status_code=409,
                detail="Only ongoing semesters can be finalized"
            )

        return repo.update_record(
            db,
            semester,
            {"status": "completed"}
        )

    return execute_transaction(db, operation)


def delete_semester(
    db: Session,
    user_id: int,
    semester_id: int
):

    def operation():

        semester = require_semester(
            db, semester_id, user_id
        )

        if semester.status != "upcoming":
            raise HTTPException(
                status_code=409,
                detail="Only upcoming semesters can be deleted"
            )

        repo.delete_record(db, semester)

    return execute_transaction(db, operation)


# =====================================
# ATTENDANCE SUMMARY
# =====================================

def build_subject_response(
    db: Session,
    subject
):

    total_classes = db.scalar(
        select(func.count(Attendance.attendance_id))
        .where(
            Attendance.subject_id == subject.subject_id,
            Attendance.status.in_(["present", "absent"])
        )
    ) or 0

    attended_classes = db.scalar(
        select(func.count(Attendance.attendance_id))
        .where(
            Attendance.subject_id == subject.subject_id,
            Attendance.status == "present"
        )
    ) or 0

    response = SubjectResponse.model_validate(subject)

    return response.model_copy(
        update={
            "total_classes": total_classes,
            "attended_classes": attended_classes
        }
    )


# =====================================
# SUBJECT MANAGEMENT
# =====================================

def list_subjects(
    db: Session,
    user_id: int,
    semester_id: int
):

    require_semester(
        db, semester_id, user_id
    )

    subjects = repo.get_subjects(
        db, semester_id, user_id
    )

    return [
        build_subject_response(db, subject)
        for subject in subjects
    ]


def get_subject(
    db: Session,
    user_id: int,
    subject_id: int
):

    subject = require_subject(
        db, subject_id, user_id
    )

    return build_subject_response(db, subject)


def create_subject(
    db: Session,
    user_id: int,
    data: SubjectCreate
):

    def operation():

        semester = require_semester(
            db, data.semester_id, user_id
        )

        ensure_semester_editable(semester)

        existing = repo.get_subject_by_code(
            db,
            data.semester_id,
            data.subject_code,
            user_id
        )

        if existing:
            raise HTTPException(
                status_code=409,
                detail="Subject code already exists"
            )

        subject = repo.create_subject(
            db,
            semester,
            data.model_dump(
                exclude={"semester_id"}
            )
        )

        return build_subject_response(db, subject)

    return execute_transaction(db, operation)


def update_subject(
    db: Session,
    user_id: int,
    subject_id: int,
    data: SubjectUpdate
):

    def operation():

        subject = require_subject(
            db, subject_id, user_id
        )

        ensure_semester_editable(subject.semester)

        updates = data.model_dump(
            exclude_unset=True
        )

        nullable_fields = {
            "teacher_name",
            "description"
        }

        updates = {
            field: value
            for field, value in updates.items()
            if value is not None
            or field in nullable_fields
        }

        subject = repo.update_record(
            db, subject, updates
        )

        return build_subject_response(db, subject)

    return execute_transaction(db, operation)


def delete_subject(
    db: Session,
    user_id: int,
    subject_id: int
):

    def operation():

        subject = require_subject(
            db, subject_id, user_id
        )

        ensure_semester_editable(subject.semester)

        repo.delete_record(db, subject)

    return execute_transaction(db, operation)
# STUDY MATERIAL MANAGEMENT
from app.schemas.material import MaterialCreate, MaterialUpdate, MaterialResponse


def require_material(db, material_id, user_id):
    material = repo.get_material_by_id(db, material_id, user_id)
    if material is None:
        raise HTTPException(404, 'Study material not found')
    return material


def material_response(material):
    return MaterialResponse.model_validate(material).model_copy(update={'file_path': None})


def list_materials(db, user_id, semester_id):
    require_semester(db, semester_id, user_id)
    return [material_response(m) for m in repo.get_materials(db, semester_id, user_id)]


def get_material(db, user_id, material_id):
    return material_response(require_material(db, material_id, user_id))


def create_material(db, user_id, data: MaterialCreate):
    def operation():
        subject = require_subject(db, data.subject_id, user_id)
        ensure_semester_editable(require_semester(db, subject.semester_id, user_id))
        return material_response(repo.create_material(db, data.model_dump(mode='json')))
    return execute_transaction(db, operation)


def update_material(db, user_id, material_id, data: MaterialUpdate):
    def operation():
        material = require_material(db, material_id, user_id)
        subject = require_subject(db, material.subject_id, user_id)
        ensure_semester_editable(require_semester(db, subject.semester_id, user_id))
        updates = data.model_dump(mode='json', exclude_unset=True)
        for field in ('title', 'material_type', 'is_bookmarked'):
            if field in updates and updates[field] is None:
                raise HTTPException(422, f'{field} cannot be null')
        if updates.get('resource_url', material.resource_url) is None and not material.file_path:
            raise HTTPException(422, 'Resource URL is required')
        return material_response(repo.update_record(db, material, updates))
    return execute_transaction(db, operation)


def update_material_bookmark(db, user_id, material_id, is_bookmarked):
    def operation():
        material = require_material(db, material_id, user_id)
        return material_response(repo.update_record(db, material, {'is_bookmarked': is_bookmarked}))
    return execute_transaction(db, operation)


def delete_material(db, user_id, material_id):
    def operation():
        material = require_material(db, material_id, user_id)
        subject = require_subject(db, material.subject_id, user_id)
        ensure_semester_editable(require_semester(db, subject.semester_id, user_id))
        if material.file_path:
            raise HTTPException(409, 'File-backed material deletion is not supported')
        repo.delete_record(db, material)
    return execute_transaction(db, operation)
