from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db

from app.schemas.ml import MLInsightsResponse

from app.services.ml_service import get_ml_insights

from app.dependencies.auth import get_current_user


router = APIRouter(
    prefix="/ml",
    tags=["Machine Learning"],
)


@router.get(
    "/insights",
    response_model=MLInsightsResponse,
)
def ml_insights(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):

    return get_ml_insights(
        db,
        current_user.user_id,
    )