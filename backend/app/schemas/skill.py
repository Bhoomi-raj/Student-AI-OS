
from datetime import datetime
from typing import Literal

from app.schemas.common import BaseSchema


SkillCategory = Literal[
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
]


# ==========================================
# SKILL RESPONSE
# ==========================================

class SkillResponse(BaseSchema):

    skill_id: int

    skill_name: str

    category: SkillCategory

    description: str | None

    is_active: bool

    created_at: datetime

    updated_at: datetime
