
from datetime import date, datetime
from decimal import Decimal
from typing import Literal, Annotated

from pydantic import (
    Field,
    ConfigDict,
    HttpUrl,
    StringConstraints,
    model_validator
)

from app.schemas.common import (
    BaseSchema,
    RequestSchema
)


# ==========================================
# ENUM TYPES
# ==========================================

ProjectType = Literal[
    "personal",
    "academic",
    "hackathon",
    "internship",
    "freelance",
    "open_source"
]

ProjectStatus = Literal[
    "planned",
    "in_progress",
    "completed",
    "on_hold",
    "cancelled"
]

TechnologyName = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True,
        min_length=1,
        max_length=100
    )
]


# ==========================================
# PROJECT CREATE
# ==========================================

class ProjectCreate(RequestSchema):

    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid"
    )

    title: str = Field(
        min_length=2,
        max_length=255
    )

    description: str | None = None

    project_type: ProjectType = "personal"

    technology_stack: list[TechnologyName] | None = Field(
        default=None,
        max_length=50
    )

    github_url: HttpUrl | None = None

    deployment_url: HttpUrl | None = None

    documentation_url: HttpUrl | None = None

    start_date: date | None = None

    target_date: date | None = None

    progress_percentage: Decimal = Field(
        default=Decimal("0"),
        ge=0,
        le=100,
        max_digits=5,
        decimal_places=2
    )

    is_portfolio_project: bool = False

    @model_validator(mode="after")
    def validate_project(self):

        if (
            self.start_date is not None
            and self.target_date is not None
            and self.target_date < self.start_date
        ):
            raise ValueError(
                "Target date cannot be before start date"
            )

        for url in (
            self.github_url,
            self.deployment_url,
            self.documentation_url
        ):
            if url is not None and len(str(url)) > 500:
                raise ValueError(
                    "URL cannot exceed 500 characters"
                )

        return self


# ==========================================
# PROJECT UPDATE
# ==========================================

class ProjectUpdate(RequestSchema):

    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid"
    )

    title: str | None = Field(
        default=None,
        min_length=2,
        max_length=255
    )

    description: str | None = None

    project_type: ProjectType | None = None

    technology_stack: list[TechnologyName] | None = Field(
        default=None,
        max_length=50
    )

    github_url: HttpUrl | None = None

    deployment_url: HttpUrl | None = None

    documentation_url: HttpUrl | None = None

    start_date: date | None = None

    target_date: date | None = None

    is_portfolio_project: bool | None = None

    @model_validator(mode="before")
    @classmethod
    def reject_invalid_nulls(cls, data):

        required_fields = {
            "title",
            "project_type",
            "is_portfolio_project"
        }

        if isinstance(data, dict):

            for field in required_fields:

                if field in data and data[field] is None:

                    raise ValueError(
                        f"{field} cannot be null"
                    )

        return data

    @model_validator(mode="after")
    def validate_project(self):

        if (
            self.start_date is not None
            and self.target_date is not None
            and self.target_date < self.start_date
        ):
            raise ValueError(
                "Target date cannot be before start date"
            )

        for url in (
            self.github_url,
            self.deployment_url,
            self.documentation_url
        ):
            if url is not None and len(str(url)) > 500:
                raise ValueError(
                    "URL cannot exceed 500 characters"
                )

        return self


# ==========================================
# PROJECT PROGRESS UPDATE
# ==========================================

class ProjectProgressUpdate(RequestSchema):

    progress_percentage: Decimal = Field(
        ge=0,
        le=100,
        max_digits=5,
        decimal_places=2
    )


# ==========================================
# PROJECT STATUS UPDATE
# ==========================================

class ProjectStatusUpdate(RequestSchema):

    status: ProjectStatus


# ==========================================
# PROJECT RESPONSE
# ==========================================

class ProjectResponse(BaseSchema):

    project_id: int

    user_id: int

    title: str

    description: str | None

    project_type: ProjectType

    technology_stack: list[str] | None

    github_url: str | None

    deployment_url: str | None

    documentation_url: str | None

    start_date: date | None

    target_date: date | None

    progress_percentage: Decimal

    status: ProjectStatus

    is_portfolio_project: bool

    completed_at: datetime | None

    created_at: datetime

    updated_at: datetime
