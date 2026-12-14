import pytest

from sqlalchemy import inspect, select, func
from sqlalchemy.orm import configure_mappers

from app.database.base import Base

from app.models.user import (
    User,
    StudentProfile,
)

from app.models.college import (
    Semester,
    Subject,
    Attendance,
    Timetable,
    Exam,
    Mark,
    Assignment,
    StudyMaterial,
)

from app.models.productivity import (
    Task,
    Goal,
    Reminder,
    StudySession,
    StudyPlan,
    StudyPlanItem,
    ProductivitySettings,
)


MODELS = [
    User,
    StudentProfile,
    Semester,
    Subject,
    Attendance,
    Timetable,
    Exam,
    Mark,
    Assignment,
    StudyMaterial,
    Task,
    Goal,
    Reminder,
    StudySession,
    StudyPlan,
    StudyPlanItem,
    ProductivitySettings,
]


# ==========================================
# Model Registration
# ==========================================

def test_model_registration():

    configure_mappers()

    expected_tables = {
        model.__tablename__
        for model in MODELS
    }

    assert expected_tables.issubset(
        Base.metadata.tables.keys()
    )


# ==========================================
# Database Table Availability
# ==========================================

@pytest.mark.parametrize("model", MODELS)
def test_database_model(db_session, model):

    inspector = inspect(db_session.connection())

    assert inspector.has_table(
        model.__tablename__
    )

    count = db_session.scalar(
        select(func.count()).select_from(model)
    )

    assert isinstance(count, int)

    assert count >= 0


# ==========================================
# User Relationships
# ==========================================

def test_user_relationships():

    mapper = inspect(User)

    expected_relationships = {
        "profile",
        "semesters",
        "tasks",
        "goals",
        "reminders",
        "study_sessions",
        "study_plans",
        "productivity_settings",
    }

    assert expected_relationships.issubset(
        mapper.relationships.keys()
    )