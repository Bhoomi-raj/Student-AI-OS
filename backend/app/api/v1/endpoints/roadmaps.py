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

from app.schemas.roadmap import (
    RoadmapCreate,
    RoadmapUpdate,
    RoadmapStatusUpdate,
    RoadmapResponse,
    RoadmapDetailResponse,
    RoadmapProgressResponse,
    RoadmapDifficulty,
    RoadmapStatus,
    RoadmapGeneratedBy,
    RoadmapStepCreate,
    RoadmapStepUpdate,
    RoadmapStepStatusUpdate,
    RoadmapStepResponse,
    RoadmapStepStatus
)

from app.services import career_service as service


router = APIRouter(
    prefix="/roadmaps",
    tags=["Roadmaps"]
)
# ==========================================
# CREATE ROADMAP
# ==========================================

@router.post(
    "",
    response_model=RoadmapResponse,
    status_code=status.HTTP_201_CREATED
)
def create_roadmap(
    data: RoadmapCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.create_roadmap(
        db=db,
        user_id=current_user.user_id,
        data=data
    )


# ==========================================
# GET ALL ROADMAPS
# ==========================================

@router.get(
    "",
    response_model=list[RoadmapResponse]
)
def get_roadmaps(
    career_goal_id: int | None = Query(None, gt=0),
    difficulty_level: RoadmapDifficulty | None = Query(None),
    status: RoadmapStatus | None = Query(None),
    generated_by: RoadmapGeneratedBy | None = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_roadmaps(
        db=db,
        user_id=current_user.user_id,
        career_goal_id=career_goal_id,
        difficulty_level=difficulty_level,
        status=status,
        generated_by=generated_by
    )



# ==========================================
# GET SINGLE ROADMAP STEP
# ==========================================

@router.get(
    "/steps/{step_id}",
    response_model=RoadmapStepResponse
)
def get_roadmap_step(
    step_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_roadmap_step(
        db=db,
        user_id=current_user.user_id,
        step_id=step_id
    )


# ==========================================
# UPDATE ROADMAP STEP
# ==========================================

@router.patch(
    "/steps/{step_id}",
    response_model=RoadmapStepResponse
)
def update_roadmap_step(
    data: RoadmapStepUpdate,
    step_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.update_roadmap_step(
        db=db,
        user_id=current_user.user_id,
        step_id=step_id,
        data=data
    )


# ==========================================
# UPDATE ROADMAP STEP STATUS
# ==========================================

@router.patch(
    "/steps/{step_id}/status",
    response_model=RoadmapStepResponse
)
def update_roadmap_step_status(
    data: RoadmapStepStatusUpdate,
    step_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.update_roadmap_step_status(
        db=db,
        user_id=current_user.user_id,
        step_id=step_id,
        data=data
    )


# ==========================================
# DELETE ROADMAP STEP
# ==========================================

@router.delete(
    "/steps/{step_id}",
    response_model=MessageResponse
)
def delete_roadmap_step(
    step_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.delete_roadmap_step(
        db=db,
        user_id=current_user.user_id,
        step_id=step_id
    )



# ==========================================
# GET SINGLE ROADMAP
# ==========================================

@router.get(
    "/{roadmap_id}",
    response_model=RoadmapDetailResponse
)
def get_roadmap(
    roadmap_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_roadmap(
        db=db,
        user_id=current_user.user_id,
        roadmap_id=roadmap_id
    )


# ==========================================
# UPDATE ROADMAP
# ==========================================

@router.patch(
    "/{roadmap_id}",
    response_model=RoadmapResponse
)
def update_roadmap(
    data: RoadmapUpdate,
    roadmap_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.update_roadmap(
        db=db,
        user_id=current_user.user_id,
        roadmap_id=roadmap_id,
        data=data
    )


# ==========================================
# UPDATE ROADMAP STATUS
# ==========================================

@router.patch(
    "/{roadmap_id}/status",
    response_model=RoadmapResponse
)
def update_roadmap_status(
    data: RoadmapStatusUpdate,
    roadmap_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.update_roadmap_status(
        db=db,
        user_id=current_user.user_id,
        roadmap_id=roadmap_id,
        data=data
    )


# ==========================================
# DELETE ROADMAP
# ==========================================

@router.delete(
    "/{roadmap_id}",
    response_model=MessageResponse
)
def delete_roadmap(
    roadmap_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.delete_roadmap(
        db=db,
        user_id=current_user.user_id,
        roadmap_id=roadmap_id
    )

# ==========================================
# GET ROADMAP PROGRESS
# ==========================================

@router.get(
    "/{roadmap_id}/progress",
    response_model=RoadmapProgressResponse
)
def get_roadmap_progress(
    roadmap_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_roadmap_progress(
        db=db,
        user_id=current_user.user_id,
        roadmap_id=roadmap_id
    )


# ==========================================
# CREATE ROADMAP STEP
# ==========================================

@router.post(
    "/{roadmap_id}/steps",
    response_model=RoadmapStepResponse,
    status_code=status.HTTP_201_CREATED
)
def create_roadmap_step(
    data: RoadmapStepCreate,
    roadmap_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.create_roadmap_step(
        db=db,
        user_id=current_user.user_id,
        roadmap_id=roadmap_id,
        data=data
    )


# ==========================================
# GET ALL ROADMAP STEPS
# ==========================================

@router.get(
    "/{roadmap_id}/steps",
    response_model=list[RoadmapStepResponse]
)
def get_roadmap_steps(
    roadmap_id: int = Path(gt=0),
    status: RoadmapStepStatus | None = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_roadmap_steps(
        db=db,
        user_id=current_user.user_id,
        roadmap_id=roadmap_id,
        status=status
    )
