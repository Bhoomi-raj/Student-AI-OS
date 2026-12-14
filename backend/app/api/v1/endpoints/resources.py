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

from app.schemas.resource import (
    ResourceCreate,
    ResourceUpdate,
    ResourceProgressUpdate,
    ResourceStatusUpdate,
    ResourceBookmarkUpdate,
    ResourceResponse,
    ResourceType,
    ResourceDifficulty,
    ResourceStatus
)

from app.services import career_service as service


router = APIRouter(
    prefix="/resources",
    tags=["Resources"]
)
# ==========================================
# CREATE RESOURCE
# ==========================================

@router.post(
    "",
    response_model=ResourceResponse,
    status_code=status.HTTP_201_CREATED
)
def create_resource(
    data: ResourceCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.create_resource(
        db=db,
        user_id=current_user.user_id,
        data=data
    )
# ==========================================
# GET ALL RESOURCES
# ==========================================

@router.get(
    "",
    response_model=list[ResourceResponse]
)
def get_resources(
    skill_id: int | None = Query(None, gt=0),
    resource_type: ResourceType | None = Query(None),
    difficulty_level: ResourceDifficulty | None = Query(None),
    status: ResourceStatus | None = Query(None),
    is_free: bool | None = Query(None),
    is_bookmarked: bool | None = Query(None),
    search: str | None = Query(None, max_length=255),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_resources(
        db=db,
        user_id=current_user.user_id,
        skill_id=skill_id,
        resource_type=resource_type,
        difficulty_level=difficulty_level,
        status=status,
        is_free=is_free,
        is_bookmarked=is_bookmarked,
        search=search
    )
# ==========================================
# GET SINGLE RESOURCE
# ==========================================

@router.get(
    "/{resource_id}",
    response_model=ResourceResponse
)
def get_resource(
    resource_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_resource(
        db=db,
        user_id=current_user.user_id,
        resource_id=resource_id
    )
# ==========================================
# UPDATE RESOURCE
# ==========================================

@router.patch(
    "/{resource_id}",
    response_model=ResourceResponse
)
def update_resource(
    data: ResourceUpdate,
    resource_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.update_resource(
        db=db,
        user_id=current_user.user_id,
        resource_id=resource_id,
        data=data
    )
# ==========================================
# UPDATE RESOURCE PROGRESS
# ==========================================

@router.patch(
    "/{resource_id}/progress",
    response_model=ResourceResponse
)
def update_resource_progress(
    data: ResourceProgressUpdate,
    resource_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.update_resource_progress(
        db=db,
        user_id=current_user.user_id,
        resource_id=resource_id,
        data=data
    )
# ==========================================
# UPDATE RESOURCE STATUS
# ==========================================

@router.patch(
    "/{resource_id}/status",
    response_model=ResourceResponse
)
def update_resource_status(
    data: ResourceStatusUpdate,
    resource_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.update_resource_status(
        db=db,
        user_id=current_user.user_id,
        resource_id=resource_id,
        data=data
    )
# ==========================================
# UPDATE RESOURCE BOOKMARK
# ==========================================

@router.patch(
    "/{resource_id}/bookmark",
    response_model=ResourceResponse
)
def update_resource_bookmark(
    data: ResourceBookmarkUpdate,
    resource_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.update_resource_bookmark(
        db=db,
        user_id=current_user.user_id,
        resource_id=resource_id,
        data=data
    )
# ==========================================
# DELETE RESOURCE
# ==========================================

@router.delete(
    "/{resource_id}",
    response_model=MessageResponse
)
def delete_resource(
    resource_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.delete_resource(
        db=db,
        user_id=current_user.user_id,
        resource_id=resource_id
    )