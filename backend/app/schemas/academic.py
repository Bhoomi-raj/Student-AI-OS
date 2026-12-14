from typing import Literal

from pydantic import BaseModel

from app.schemas.semester import SemesterResponse
from app.schemas.subject import SubjectResponse
from app.schemas.attendance import AttendanceResponse
from app.schemas.timetable import TimetableResponse
from app.schemas.exam import ExamResponse
from app.schemas.mark import MarkResponse
from app.schemas.assignment import AssignmentResponse
from app.schemas.material import MaterialResponse


class AttendanceStatistics(BaseModel):

    total_classes: int
    attended_classes: int
    missed_classes: int

    percentage: float | None

    target: float
    subjects_below_target: int


class ExamStatistics(BaseModel):

    total_exams: int
    upcoming_exams: int
    past_exams: int
    recorded_results: int


class AssignmentStatistics(BaseModel):

    total_assignments: int
    pending_assignments: int
    in_progress_assignments: int
    completed_assignments: int
    submitted_assignments: int
    overdue_assignments: int

    completion_percentage: float


class MaterialStatistics(BaseModel):

    total_materials: int
    bookmarked_materials: int


class SubjectPerformance(BaseModel):

    subject_id: int
    subject_name: str
    subject_code: str

    credits: int

    total_classes: int
    attended_classes: int

    attendance_percentage: float | None

    total_exams: int
    recorded_exams: int

    marks_obtained: float
    total_marks: float

    percentage: float | None

    grade: str | None
    grade_point: int | None

    risk_level: Literal[
        "high",
        "medium",
        "low",
        "unknown"
    ]


class SemesterPerformance(BaseModel):

    semester_id: int
    semester_number: int

    credits: int

    sgpa: float | None

    is_estimated: bool = True


class AcademicPerformanceResponse(BaseModel):

    semesters: list[SemesterPerformance]

    cgpa: float | None

    is_estimated: bool = True


class AcademicInsight(BaseModel):

    category: Literal[
        "attendance",
        "exam",
        "assignment",
        "performance",
        "general"
    ]

    priority: Literal[
        "high",
        "medium",
        "low"
    ]

    title: str
    message: str

    subject_id: int | None = None


class AcademicAnalyticsResponse(BaseModel):

    semester_id: int

    attendance: AttendanceStatistics
    exams: ExamStatistics
    assignments: AssignmentStatistics
    materials: MaterialStatistics

    subject_performance: list[SubjectPerformance]

    estimated_sgpa: float | None


class AcademicOverviewResponse(BaseModel):

    semester: SemesterResponse

    subjects: list[SubjectResponse]

    attendance_records: list[AttendanceResponse]

    timetable: list[TimetableResponse]

    exams: list[ExamResponse]

    marks: list[MarkResponse]

    assignments: list[AssignmentResponse]

    materials: list[MaterialResponse]

    analytics: AcademicAnalyticsResponse

    performance: AcademicPerformanceResponse

    insights: list[AcademicInsight]