
from fastapi import APIRouter, Depends, Query, Path
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User

from app.schemas.skill import (
    SkillResponse,
    SkillCategory
)

from app.services import career_service as service


router = APIRouter(
    prefix="/skills",
    tags=["Skill Catalogue"]
)


# ==========================================
# GET ALL SKILLS
# ==========================================

@router.get(
    "",
    response_model=list[SkillResponse]
)
def get_skills(
    category: SkillCategory | None = Query(None),
    search: str | None = Query(None, max_length=150),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_skills(
        db=db,
        category=category,
        search=search
    )


# ==========================================
# GET SINGLE SKILL
# ==========================================

@router.get(
    "/{skill_id}",
    response_model=SkillResponse
)
def get_skill(
    skill_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_skill(
        db=db,
        skill_id=skill_id
    )
