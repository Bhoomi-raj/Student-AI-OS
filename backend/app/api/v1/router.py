import logging

from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)
from app.api.v1.endpoints import tasks
from app.api.v1.endpoints import semesters, subjects
from sqlalchemy import text
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from app.api.v1.endpoints import academics
from app.database.session import get_db
from app.api.v1.endpoints import career_goals
from app.api.v1.endpoints import productivity_settings
from app.api.v1.endpoints import (
    ai_conversations,
    ai_messages,
    ai_recommendations,
    ai_chat
)
from app.api.v1.endpoints import productivity
from app.api.v1.endpoints import attendance, timetable
from app.api.v1.endpoints import (
    auth,
    profile
)

from app.api.v1.endpoints import ml
from app.api.v1.endpoints import dashboard
from app.api.v1.endpoints import goals
from app.api.v1.endpoints import study_plans
from app.api.v1.endpoints import reminders
from app.api.v1.endpoints import study_sessions
from app.api.v1.endpoints import exams, marks
from app.api.v1.endpoints import skills, student_skills
from app.api.v1.endpoints import roadmaps
from app.api.v1.endpoints import projects
from app.api.v1.endpoints import career
from app.api.v1.endpoints import resources
api_router = APIRouter()
from app.api.v1.endpoints import assignments, materials
api_router.include_router(semesters.router)
api_router.include_router(subjects.router)
api_router.include_router(tasks.router)
api_router.include_router(auth.router)
api_router.include_router(projects.router)
api_router.include_router(career_goals.router)
api_router.include_router(productivity_settings.router)
api_router.include_router(productivity.router)
api_router.include_router(goals.router)
api_router.include_router(study_plans.router)
api_router.include_router(reminders.router)
api_router.include_router(ml.router)
api_router.include_router(career.router)
api_router.include_router(dashboard.router)
api_router.include_router(resources.router)
api_router.include_router(roadmaps.router)
api_router.include_router(skills.router)
api_router.include_router(student_skills.router)
api_router.include_router(study_sessions.router)
api_router.include_router(profile.router)
api_router.include_router(assignments.router)
api_router.include_router(materials.router)
api_router.include_router(exams.router)
api_router.include_router(marks.router)
api_router.include_router(academics.router)

api_router.include_router(ai_conversations.router)

api_router.include_router(ai_messages.router)
logger = logging.getLogger("student_ai_os.database")
api_router.include_router(ai_recommendations.router)

api_router.include_router(ai_chat.router)

api_router.include_router(attendance.router)
api_router.include_router(timetable.router)
@api_router.get(
    "/health/database",
    tags=["Health"]
)
def database_health(
    db: Session = Depends(get_db)
):
    try:
        db.execute(text("SELECT 1"))

        return {
            "database": "MySQL",
            "status": "connected"
        }

    except SQLAlchemyError as exc:

        original_error = getattr(exc, "orig", None)
        error_args = getattr(original_error, "args", ())

        error_code = (
            error_args[0]
            if error_args and isinstance(error_args[0], int)
            else "unknown"
        )

        logger.error(
            "Database health check failed: type=%s, mysql_code=%s",
            type(exc).__name__,
            error_code
        )

        raise HTTPException(
            status_code=503,
            detail="Database connection failed"
        ) from exc