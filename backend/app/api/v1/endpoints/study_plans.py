from fastapi import (
    APIRouter,
    Depends,
    Response,
    status
)

from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User

from app.schemas.study_plan import (
    StudyPlanCreate,
    StudyPlanUpdate,
    StudyPlanResponse,
    StudyPlanStatusUpdate,
    StudyPlanItemCreate,
    StudyPlanItemUpdate,
    StudyPlanItemResponse,
    StudyPlanItemStatusUpdate,
    PlanStatus,
    PlanType
)

from app.services import productivity_service as service


router = APIRouter(
    prefix="/study-plans",
    tags=["Study Planner"]
)


# ==========================================
# STUDY PLANS
# ==========================================

@router.get(
    "",
    response_model=list[StudyPlanResponse]
)
def list_study_plans(
    status: PlanStatus | None = None,
    plan_type: PlanType | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.list_study_plans(
        db,
        current_user.user_id,
        status=status,
        plan_type=plan_type
    )


@router.get(
    "/{plan_id}",
    response_model=StudyPlanResponse
)
def get_study_plan(
    plan_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.get_study_plan(
        db,
        current_user.user_id,
        plan_id
    )


@router.post(
    "",
    response_model=StudyPlanResponse,
    status_code=status.HTTP_201_CREATED
)
def create_study_plan(
    data: StudyPlanCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.create_study_plan(
        db,
        current_user.user_id,
        data
    )


@router.patch(
    "/{plan_id}",
    response_model=StudyPlanResponse
)
def update_study_plan(
    plan_id: int,
    data: StudyPlanUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.update_study_plan(
        db,
        current_user.user_id,
        plan_id,
        data
    )


@router.patch(
    "/{plan_id}/status",
    response_model=StudyPlanResponse
)
def update_study_plan_status(
    plan_id: int,
    data: StudyPlanStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.update_study_plan_status(
        db,
        current_user.user_id,
        plan_id,
        data.status
    )


@router.delete(
    "/{plan_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_study_plan(
    plan_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    service.delete_study_plan(
        db,
        current_user.user_id,
        plan_id
    )

    return Response(
        status_code=status.HTTP_204_NO_CONTENT
    )


# ==========================================
# STUDY PLAN ITEMS
# ==========================================

@router.get(
    "/{plan_id}/items",
    response_model=list[StudyPlanItemResponse]
)
def list_study_plan_items(
    plan_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.list_study_plan_items(
        db,
        current_user.user_id,
        plan_id
    )


@router.post(
    "/{plan_id}/items",
    response_model=StudyPlanItemResponse,
    status_code=status.HTTP_201_CREATED
)
def create_study_plan_item(
    plan_id: int,
    data: StudyPlanItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.create_study_plan_item(
        db,
        current_user.user_id,
        plan_id,
        data
    )


@router.patch(
    "/items/{item_id}",
    response_model=StudyPlanItemResponse
)
def update_study_plan_item(
    item_id: int,
    data: StudyPlanItemUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.update_study_plan_item(
        db,
        current_user.user_id,
        item_id,
        data
    )


@router.patch(
    "/items/{item_id}/status",
    response_model=StudyPlanItemResponse
)
def update_study_plan_item_status(
    item_id: int,
    data: StudyPlanItemStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return service.update_study_plan_item_status(
        db,
        current_user.user_id,
        item_id,
        data.status
    )


@router.delete(
    "/items/{item_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_study_plan_item(
    item_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    service.delete_study_plan_item(
        db,
        current_user.user_id,
        item_id
    )

    return Response(
        status_code=status.HTTP_204_NO_CONTENT
    )