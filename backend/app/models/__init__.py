# User Management

from app.models.user import (
    User,
    StudentProfile
)


# College OS

from app.models.college import (
    Semester,
    Subject,
    Attendance,
    Timetable,
    Exam,
    Mark,
    Assignment,
    StudyMaterial
)


# Productivity OS
from app.models.productivity import (
    Task,
    Goal,
    Reminder,
    StudySession,
    StudyPlan,
    StudyPlanItem,
    ProductivitySettings
)


# Career OS

from app.models.career import (
    CareerGoal,
    Skill,
    StudentSkill,
    Roadmap,
    RoadmapStep,
    Project,
    Resource
)


# AI Intelligence

from app.models.ai import (
    AIRecommendation,
    AIConversation,
    AIMessage
)