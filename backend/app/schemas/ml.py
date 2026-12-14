from pydantic import BaseModel


class PerformancePrediction(BaseModel):

    subject_id: int
    subject_name: str

    available: bool

    predicted_percentage: float | None = None
    historical_average: float | None = None

    trend: str | None = None

    records_used: int

    validation_records: int | None = None
    validation_mae: float | None = None

    model: str | None = None
    message: str | None = None


class AttendanceRisk(BaseModel):

    subject_id: int
    subject_name: str

    attendance_percentage: float | None = None

    target_percentage: float = 75

    risk_level: str

    classes_required: int
    safe_absences: int


class StudyRecommendation(BaseModel):

    subject_id: int
    subject_name: str

    priority_score: float
    priority: str

    recommended_minutes: int


class MLInsightsResponse(BaseModel):

    total_subjects: int

    performance_predictions: list[
        PerformancePrediction
    ]

    attendance_risks: list[
        AttendanceRisk
    ]

    study_recommendations: list[
        StudyRecommendation
    ]