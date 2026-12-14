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

from app.schemas.project import (
    ProjectCreate,
    ProjectUpdate,
    ProjectProgressUpdate,
    ProjectStatusUpdate,
    ProjectResponse,
    ProjectType,
    ProjectStatus
)

from app.services import career_service as service


router = APIRouter(
    prefix="/projects",
    tags=["Projects"]
)

# ==========================================
# CREATE PROJECT
# ==========================================

@router.post(
    "",
    response_model=ProjectResponse,
    status_code=status.HTTP_201_CREATED
)
def create_project(
    data: ProjectCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.create_project(
        db=db,
        user_id=current_user.user_id,
        data=data
    )
# ==========================================
# GET ALL PROJECTS
# ==========================================

@router.get(
    "",
    response_model=list[ProjectResponse]
)
def get_projects(
    project_type: ProjectType | None = Query(None),
    status: ProjectStatus | None = Query(None),
    is_portfolio_project: bool | None = Query(None),
    search: str | None = Query(None, max_length=255),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_projects(
        db=db,
        user_id=current_user.user_id,
        project_type=project_type,
        status=status,
        is_portfolio_project=is_portfolio_project,
        search=search
    )
# ==========================================
# GET SINGLE PROJECT
# ==========================================

@router.get(
    "/{project_id}",
    response_model=ProjectResponse
)
def get_project(
    project_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_project(
        db=db,
        user_id=current_user.user_id,
        project_id=project_id
    )
# ==========================================
# UPDATE PROJECT
# ==========================================

@router.patch(
    "/{project_id}",
    response_model=ProjectResponse
)
def update_project(
    data: ProjectUpdate,
    project_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.update_project(
        db=db,
        user_id=current_user.user_id,
        project_id=project_id,
        data=data
    )
# ==========================================
# UPDATE PROJECT PROGRESS
# ==========================================

@router.patch(
    "/{project_id}/progress",
    response_model=ProjectResponse
)
def update_project_progress(
    data: ProjectProgressUpdate,
    project_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.update_project_progress(
        db=db,
        user_id=current_user.user_id,
        project_id=project_id,
        data=data
    )
# ==========================================
# UPDATE PROJECT STATUS
# ==========================================

@router.patch(
    "/{project_id}/status",
    response_model=ProjectResponse
)
def update_project_status(
    data: ProjectStatusUpdate,
    project_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.update_project_status(
        db=db,
        user_id=current_user.user_id,
        project_id=project_id,
        data=data
    )

# ==========================================
# DELETE PROJECT
# ==========================================

@router.delete(
    "/{project_id}",
    response_model=MessageResponse
)
def delete_project(
    project_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.delete_project(
        db=db,
        user_id=current_user.user_id,
        project_id=project_id
    )