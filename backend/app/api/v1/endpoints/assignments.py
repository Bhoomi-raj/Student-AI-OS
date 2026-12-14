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

from app.schemas.assignment import (
    AssignmentCreate,
    AssignmentUpdate,
    AssignmentResponse,
    AssignmentStatusUpdate
)

from app.services import academic_service as service


router = APIRouter(
    prefix="/assignments",
    tags=["Assignments"]
)


@router.get(
    "",
    response_model=list[AssignmentResponse]
)
def get_assignments(
    semester_id: int = Query(gt=0),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.list_assignments(
        db,
        user.user_id,
        semester_id
    )


@router.get(
    "/{assignment_id}",
    response_model=AssignmentResponse
)
def get_assignment(
    assignment_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.get_assignment(
        db,
        user.user_id,
        assignment_id
    )


@router.post(
    "",
    response_model=AssignmentResponse,
    status_code=status.HTTP_201_CREATED
)
def create_assignment(
    data: AssignmentCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.create_assignment(
        db,
        user.user_id,
        data
    )


@router.patch(
    "/{assignment_id}",
    response_model=AssignmentResponse
)
def update_assignment(
    assignment_id: int,
    data: AssignmentUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.update_assignment(
        db,
        user.user_id,
        assignment_id,
        data
    )


@router.patch(
    "/{assignment_id}/status",
    response_model=AssignmentResponse
)
def update_assignment_status(
    assignment_id: int,
    data: AssignmentStatusUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return service.update_assignment_status(
        db,
        user.user_id,
        assignment_id,
        data.status
    )


@router.delete(
    "/{assignment_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_assignment(
    assignment_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    service.delete_assignment(
        db,
        user.user_id,
        assignment_id
    )

    return Response(status_code=204)