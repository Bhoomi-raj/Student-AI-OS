from fastapi import (
    APIRouter,
    Depends,
    Query,
    Response,
    status
)

from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User

from app.schemas.material import (
    MaterialCreate,
    MaterialUpdate,
    MaterialResponse,
    MaterialBookmarkUpdate
)

from app.services import academic_service as service


router = APIRouter(
    prefix="/materials",
    tags=["Study Materials"]
)


@router.get(
    "",
    response_model=list[MaterialResponse]
)
def get_materials(
    semester_id: int = Query(gt=0),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.list_materials(
        db,
        user.user_id,
        semester_id
    )


@router.get(
    "/{material_id}",
    response_model=MaterialResponse
)
def get_material(
    material_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.get_material(
        db,
        user.user_id,
        material_id
    )


@router.post(
    "",
    response_model=MaterialResponse,
    status_code=status.HTTP_201_CREATED
)
def create_material(
    data: MaterialCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.create_material(
        db,
        user.user_id,
        data
    )


@router.patch(
    "/{material_id}",
    response_model=MaterialResponse
)
def update_material(
    material_id: int,
    data: MaterialUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.update_material(
        db,
        user.user_id,
        material_id,
        data
    )


@router.patch(
    "/{material_id}/bookmark",
    response_model=MaterialResponse
)
def update_bookmark(
    material_id: int,
    data: MaterialBookmarkUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.update_material_bookmark(
        db,
        user.user_id,
        material_id,
        data.is_bookmarked
    )


@router.delete(
    "/{material_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_material(
    material_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    service.delete_material(
        db,
        user.user_id,
        material_id
    )

    return Response(status_code=204)