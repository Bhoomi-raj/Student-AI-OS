
from fastapi import (
    APIRouter,
    Depends,
    Query,
    Path,
    status
)

from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User

from app.schemas.common import MessageResponse
from app.schemas.skill import SkillCategory

from app.schemas.student_skill import (
    StudentSkillCreate,
    StudentSkillUpdate,
    StudentSkillProgressUpdate,
    StudentSkillStatusUpdate,
    StudentSkillResponse,
    ProficiencyLevel,
    StudentSkillStatus
)

from app.services import career_service as service


router = APIRouter(
    prefix="/student-skills",
    tags=["Student Skills"]
)


# ==========================================
# ADD STUDENT SKILL
# ==========================================

@router.post(
    "",
    response_model=StudentSkillResponse,
    status_code=status.HTTP_201_CREATED
)
def create_student_skill(
    data: StudentSkillCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.create_student_skill(
        db=db,
        user_id=current_user.user_id,
        data=data
    )


# ==========================================
# GET ALL STUDENT SKILLS
# ==========================================

@router.get(
    "",
    response_model=list[StudentSkillResponse]
)
def get_student_skills(
    category: SkillCategory | None = Query(None),
    proficiency_level: ProficiencyLevel | None = Query(None),
    status: StudentSkillStatus | None = Query(None),
    is_target_skill: bool | None = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_student_skills(
        db=db,
        user_id=current_user.user_id,
        category=category,
        proficiency_level=proficiency_level,
        status=status,
        is_target_skill=is_target_skill
    )


# ==========================================
# GET SINGLE STUDENT SKILL
# ==========================================

@router.get(
    "/{student_skill_id}",
    response_model=StudentSkillResponse
)
def get_student_skill(
    student_skill_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_student_skill(
        db=db,
        user_id=current_user.user_id,
        student_skill_id=student_skill_id
    )


# ==========================================
# UPDATE STUDENT SKILL
# ==========================================

@router.patch(
    "/{student_skill_id}",
    response_model=StudentSkillResponse
)
def update_student_skill(
    data: StudentSkillUpdate,
    student_skill_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.update_student_skill(
        db=db,
        user_id=current_user.user_id,
        student_skill_id=student_skill_id,
        data=data
    )


# ==========================================
# UPDATE SKILL PROGRESS
# ==========================================

@router.patch(
    "/{student_skill_id}/progress",
    response_model=StudentSkillResponse
)
def update_student_skill_progress(
    data: StudentSkillProgressUpdate,
    student_skill_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.update_student_skill_progress(
        db=db,
        user_id=current_user.user_id,
        student_skill_id=student_skill_id,
        data=data
    )


# ==========================================
# UPDATE SKILL STATUS
# ==========================================

@router.patch(
    "/{student_skill_id}/status",
    response_model=StudentSkillResponse
)
def update_student_skill_status(
    data: StudentSkillStatusUpdate,
    student_skill_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.update_student_skill_status(
        db=db,
        user_id=current_user.user_id,
        student_skill_id=student_skill_id,
        data=data
    )


# ==========================================
# RECORD SKILL PRACTICE
# ==========================================

@router.post(
    "/{student_skill_id}/practice",
    response_model=StudentSkillResponse
)
def record_student_skill_practice(
    student_skill_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.record_student_skill_practice(
        db=db,
        user_id=current_user.user_id,
        student_skill_id=student_skill_id
    )


# ==========================================
# DELETE STUDENT SKILL
# ==========================================

@router.delete(
    "/{student_skill_id}",
    response_model=MessageResponse
)
def delete_student_skill(
    student_skill_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.delete_student_skill(
        db=db,
        user_id=current_user.user_id,
        student_skill_id=student_skill_id
    )
