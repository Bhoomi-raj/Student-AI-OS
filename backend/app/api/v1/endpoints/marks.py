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

from app.schemas.mark import (
    MarkCreate,
    MarkUpdate,
    MarkResponse
)

from app.services import academic_service as service


router = APIRouter(
    prefix="/marks",
    tags=["Marks"]
)


@router.get(
    "",
    response_model=list[MarkResponse]
)
def get_marks(
    semester_id: int = Query(gt=0),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.list_marks(
        db,
        user.user_id,
        semester_id
    )


@router.get(
    "/{mark_id}",
    response_model=MarkResponse
)
def get_mark(
    mark_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.get_mark(
        db,
        user.user_id,
        mark_id
    )


@router.post(
    "",
    response_model=MarkResponse,
    status_code=status.HTTP_201_CREATED
)
def create_mark(
    data: MarkCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.create_mark(
        db,
        user.user_id,
        data
    )


@router.patch(
    "/{mark_id}",
    response_model=MarkResponse
)
def update_mark(
    mark_id: int,
    data: MarkUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.update_mark(
        db,
        user.user_id,
        mark_id,
        data
    )


@router.delete(
    "/{mark_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_mark(
    mark_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    service.delete_mark(
        db,
        user.user_id,
        mark_id
    )

    return Response(status_code=204)