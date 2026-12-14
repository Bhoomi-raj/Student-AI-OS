from collections import defaultdict
from datetime import date
from decimal import Decimal

from sqlalchemy.orm import Session

from app.services import academic_service as academic

from app.repositories import academic_repository as repo

from app.utils.academic_utils import (
    calculate_percentage,
    calculate_grade,
    calculate_sgpa,
    calculate_cgpa
)

from app.schemas.academic import (
    AttendanceStatistics,
    ExamStatistics,
    AssignmentStatistics,
    MaterialStatistics,
    SubjectPerformance,
    SemesterPerformance,
    AcademicPerformanceResponse,
    AcademicInsight,
    AcademicAnalyticsResponse,
    AcademicOverviewResponse
)


ATTENDANCE_TARGET = 75

ACADEMIC_RISK_THRESHOLD = 50

EXAM_ALERT_DAYS = 7
# =====================================
# ATTENDANCE ANALYTICS
# =====================================

def build_attendance_statistics(subjects):

    total_classes = sum(
        subject.total_classes
        for subject in subjects
    )

    attended_classes = sum(
        subject.attended_classes
        for subject in subjects
    )

    missed_classes = (
        total_classes - attended_classes
    )

    percentage = None

    if total_classes > 0:

        percentage = round(
            attended_classes / total_classes * 100,
            2
        )

    subjects_below_target = sum(
        1
        for subject in subjects
        if subject.total_classes > 0
        and (
            subject.attended_classes
            / subject.total_classes
            * 100
        ) < ATTENDANCE_TARGET
    )

    return AttendanceStatistics(
        total_classes=total_classes,
        attended_classes=attended_classes,
        missed_classes=missed_classes,
        percentage=percentage,
        target=ATTENDANCE_TARGET,
        subjects_below_target=subjects_below_target
    )
# =====================================
# EXAM ANALYTICS
# =====================================

def build_exam_statistics(exams, marks):

    today = date.today()

    upcoming_exams = sum(
        1
        for exam in exams
        if exam.exam_date >= today
    )

    past_exams = sum(
        1
        for exam in exams
        if exam.exam_date < today
    )

    return ExamStatistics(
        total_exams=len(exams),
        upcoming_exams=upcoming_exams,
        past_exams=past_exams,
        recorded_results=len(marks)
    )
# =====================================
# ASSIGNMENT ANALYTICS
# =====================================

def build_assignment_statistics(assignments):

    pending = 0
    in_progress = 0
    completed = 0
    submitted = 0
    overdue = 0

    for assignment in assignments:

        if assignment.status == "pending":
            pending += 1

        elif assignment.status == "in_progress":
            in_progress += 1

        elif assignment.status == "completed":
            completed += 1

        elif assignment.status == "submitted":
            submitted += 1

        if assignment.is_overdue:
            overdue += 1

    total = len(assignments)

    completion_percentage = (
        round(
            (completed + submitted) / total * 100,
            2
        )
        if total > 0
        else 0
    )

    return AssignmentStatistics(
        total_assignments=total,
        pending_assignments=pending,
        in_progress_assignments=in_progress,
        completed_assignments=completed,
        submitted_assignments=submitted,
        overdue_assignments=overdue,
        completion_percentage=completion_percentage
    )
# =====================================
# MATERIAL ANALYTICS
# =====================================

def build_material_statistics(materials):

    bookmarked = sum(
        1
        for material in materials
        if material.is_bookmarked
    )

    return MaterialStatistics(
        total_materials=len(materials),
        bookmarked_materials=bookmarked
    )
# =====================================
# ACADEMIC RISK DETECTION
# =====================================

def calculate_subject_risk(
    attendance_percentage,
    marks_percentage
):

    if (
        attendance_percentage is None
        and marks_percentage is None
    ):
        return "unknown"

    if (
        attendance_percentage is not None
        and attendance_percentage < 65
    ):
        return "high"

    if (
        marks_percentage is not None
        and marks_percentage < 40
    ):
        return "high"

    if (
        attendance_percentage is not None
        and attendance_percentage < ATTENDANCE_TARGET
    ):
        return "medium"

    if (
        marks_percentage is not None
        and marks_percentage < ACADEMIC_RISK_THRESHOLD
    ):
        return "medium"

    return "low"
# =====================================
# SUBJECT PERFORMANCE
# =====================================

def build_subject_performance(
    subjects,
    exams,
    marks
):

    exams_by_subject = defaultdict(list)
    marks_by_subject = defaultdict(list)

    for exam in exams:

        exams_by_subject[
            exam.subject_id
        ].append(exam)

    for mark in marks:

        marks_by_subject[
            mark.subject_id
        ].append(mark)

    performance = []

    for subject in subjects:

        subject_exams = exams_by_subject[
            subject.subject_id
        ]

        subject_marks = marks_by_subject[
            subject.subject_id
        ]

        obtained = sum(
            (
                Decimal(str(mark.marks_obtained))
                for mark in subject_marks
            ),
            Decimal("0")
        )

        total = sum(
            (
                Decimal(str(mark.total_marks))
                for mark in subject_marks
            ),
            Decimal("0")
        )

        percentage = calculate_percentage(
            obtained,
            total
        )

        grade = calculate_grade(
            percentage
        )

        attendance_percentage = (
            subject.attended_classes
            / subject.total_classes
            * 100
            if subject.total_classes > 0
            else None
        )

        risk_level = calculate_subject_risk(
            attendance_percentage,
            percentage
        )

        performance.append(
            SubjectPerformance(
                subject_id=subject.subject_id,
                subject_name=subject.subject_name,
                subject_code=subject.subject_code,

                credits=subject.credits,

                total_classes=subject.total_classes,
                attended_classes=subject.attended_classes,

                attendance_percentage=(
                    round(attendance_percentage, 2)
                    if attendance_percentage is not None
                    else None
                ),

                total_exams=len(subject_exams),
                recorded_exams=len(subject_marks),

                marks_obtained=float(obtained),
                total_marks=float(total),

                percentage=(
                    round(percentage, 2)
                    if percentage is not None
                    else None
                ),

                grade=(
                    grade["grade"]
                    if grade
                    else None
                ),

                grade_point=(
                    grade["grade_point"]
                    if grade
                    else None
                ),

                risk_level=risk_level
            )
        )

    return performance
# =====================================
# SEMESTER PERFORMANCE
# =====================================

def build_semester_performance(
    semester,
    subject_performance
):

    credits = sum(
        subject.credits
        for subject in subject_performance
    )

    sgpa = calculate_sgpa([
        {
            "credits": subject.credits,
            "grade_point": subject.grade_point
        }
        for subject in subject_performance
    ])

    return SemesterPerformance(
        semester_id=semester.semester_id,
        semester_number=semester.semester_number,
        credits=credits,
        sgpa=sgpa,
        is_estimated=True
    )


def get_academic_performance(
    db: Session,
    user_id: int
):

    semesters = repo.get_semesters(
        db,
        user_id
    )

    results = []

    for semester in semesters:

        subjects = academic.list_subjects(
            db,
            user_id,
            semester.semester_id
        )

        exams = academic.list_exams(
            db,
            user_id,
            semester.semester_id
        )

        marks = academic.list_marks(
            db,
            user_id,
            semester.semester_id
        )

        subject_performance = build_subject_performance(
            subjects,
            exams,
            marks
        )

        result = build_semester_performance(
            semester,
            subject_performance
        )

        results.append(result)

    eligible_semesters = [
        result
        for result, semester in zip(results, semesters)
        if semester.status == "completed"
    ]

    cgpa = calculate_cgpa([
        {
            "sgpa": semester.sgpa,
            "credits": semester.credits
        }
        for semester in eligible_semesters
    ])

    return AcademicPerformanceResponse(
        semesters=results,
        cgpa=cgpa,
        is_estimated=True
    )
# =====================================
# ACADEMIC INSIGHTS ENGINE
# =====================================

def generate_academic_insights(
    subject_performance,
    exams,
    assignments,
    marks
):

    insights = []

    today = date.today()

    recorded_exam_ids = {
        mark.exam_id
        for mark in marks
    }

    # Attendance recommendations

    for subject in subject_performance:

        attendance = subject.attendance_percentage

        if (
            attendance is not None
            and subject.total_classes > 0
            and (
                subject.attended_classes
                / subject.total_classes * 100
            ) < ATTENDANCE_TARGET
        ):

            insights.append(
                AcademicInsight(
                    category="attendance",
                    priority=(
                        "high"
                        if attendance < 65
                        else "medium"
                    ),
                    title="Low attendance detected",
                    message=(
                        f"{subject.subject_name} attendance "
                        f"is {attendance}%. "
                        f"Maintain at least "
                        f"{ATTENDANCE_TARGET}% attendance."
                    ),
                    subject_id=subject.subject_id
                )
            )

    # Upcoming examination alerts

    for exam in exams:

        days_remaining = (
            exam.exam_date - today
        ).days

        if (
            0 <= days_remaining <= EXAM_ALERT_DAYS
            and exam.exam_id not in recorded_exam_ids
        ):

            insights.append(
                AcademicInsight(
                    category="exam",
                    priority=(
                        "high"
                        if days_remaining <= 3
                        else "medium"
                    ),
                    title="Upcoming examination",
                    message=(
                        f"{exam.exam_name} is scheduled "
                        f"in {days_remaining} day(s). "
                        "Prioritize revision."
                    ),
                    subject_id=exam.subject_id
                )
            )

    # Overdue assignments

    for assignment in assignments:

        if assignment.is_overdue:

            insights.append(
                AcademicInsight(
                    category="assignment",
                    priority="high",
                    title="Overdue assignment",
                    message=(
                        f"{assignment.title} is overdue. "
                        "Complete and submit it soon."
                    ),
                    subject_id=assignment.subject_id
                )
            )

    # Academic performance alerts

    for subject in subject_performance:

        if (
            subject.percentage is not None
            and subject.percentage
            < ACADEMIC_RISK_THRESHOLD
        ):

            insights.append(
                AcademicInsight(
                    category="performance",
                    priority=(
                        "high"
                        if subject.percentage < 40
                        else "medium"
                    ),
                    title="Academic improvement needed",
                    message=(
                        f"Your recorded score in "
                        f"{subject.subject_name} is "
                        f"{subject.percentage}%. "
                        "Allocate additional revision time."
                    ),
                    subject_id=subject.subject_id
                )
            )

    # Empty or healthy state

    if not insights:

        has_records = any(
            subject.total_classes > 0
            or subject.recorded_exams > 0
            for subject in subject_performance
        )

        insights.append(
            AcademicInsight(
                category="general",
                priority="low",
                title=(
                    "No academic alerts"
                    if has_records
                    else "Start tracking academics"
                ),
                message=(
                    "No academic risks were detected "
                    "in your currently recorded data."
                    if has_records
                    else "Add attendance and examination "
                    "results to receive personalized insights."
                )
            )
        )

    priority_order = {
        "high": 0,
        "medium": 1,
        "low": 2
    }

    return sorted(
        insights,
        key=lambda insight: priority_order[
            insight.priority
        ]
    )
# =====================================
# SEMESTER DATA AGGREGATION
# =====================================

def load_semester_data(
    db: Session,
    user_id: int,
    semester_id: int
):

    semester = academic.require_semester(
        db,
        semester_id,
        user_id
    )

    return {
        "semester": semester,

        "subjects": academic.list_subjects(
            db,
            user_id,
            semester_id
        ),

        "attendance_records": academic.list_attendance(
            db,
            user_id,
            semester_id
        ),

        "timetable": academic.list_timetable(
            db,
            user_id,
            semester_id
        ),

        "exams": academic.list_exams(
            db,
            user_id,
            semester_id
        ),

        "marks": academic.list_marks(
            db,
            user_id,
            semester_id
        ),

        "assignments": academic.list_assignments(
            db,
            user_id,
            semester_id
        ),

        "materials": academic.list_materials(
            db,
            user_id,
            semester_id
        )
    }
def build_analytics_response(data):

    subjects = data["subjects"]
    exams = data["exams"]
    marks = data["marks"]
    assignments = data["assignments"]
    materials = data["materials"]

    subject_performance = build_subject_performance(
        subjects,
        exams,
        marks
    )

    semester_performance = build_semester_performance(
        data["semester"],
        subject_performance
    )

    return AcademicAnalyticsResponse(
        semester_id=data["semester"].semester_id,

        attendance=build_attendance_statistics(
            subjects
        ),

        exams=build_exam_statistics(
            exams,
            marks
        ),

        assignments=build_assignment_statistics(
            assignments
        ),

        materials=build_material_statistics(
            materials
        ),

        subject_performance=subject_performance,

        estimated_sgpa=semester_performance.sgpa
    )
# =====================================
# PUBLIC ANALYTICS SERVICE FUNCTIONS
# =====================================

def get_academic_analytics(
    db: Session,
    user_id: int,
    semester_id: int
):

    data = load_semester_data(
        db,
        user_id,
        semester_id
    )

    return build_analytics_response(data)


def get_academic_insights(
    db: Session,
    user_id: int,
    semester_id: int
):

    data = load_semester_data(
        db,
        user_id,
        semester_id
    )

    analytics = build_analytics_response(data)

    return generate_academic_insights(
        analytics.subject_performance,
        data["exams"],
        data["assignments"],
        data["marks"]
    )


def get_academic_overview(
    db: Session,
    user_id: int,
    semester_id: int
):

    data = load_semester_data(
        db,
        user_id,
        semester_id
    )

    analytics = build_analytics_response(data)

    performance = get_academic_performance(
        db,
        user_id
    )

    insights = generate_academic_insights(
        analytics.subject_performance,
        data["exams"],
        data["assignments"],
        data["marks"]
    )

    return AcademicOverviewResponse(
        **data,
        analytics=analytics,
        performance=performance,
        insights=insights
    )