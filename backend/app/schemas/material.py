from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    HttpUrl
)


MaterialType = Literal[
    "notes",
    "pdf",
    "video",
    "book",
    "website",
    "presentation",
    "other"
]


class MaterialBase(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    title: str = Field(
        min_length=1,
        max_length=255
    )

    description: str | None = None

    material_type: MaterialType = "notes"

    resource_url: HttpUrl | None = None

    is_bookmarked: bool = False


class MaterialCreate(MaterialBase):

    subject_id: int = Field(gt=0)

    resource_url: HttpUrl


class MaterialUpdate(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    title: str | None = Field(
        default=None,
        min_length=1,
        max_length=255
    )

    description: str | None = None

    material_type: MaterialType | None = None

    resource_url: HttpUrl | None = None

    is_bookmarked: bool | None = None


class MaterialBookmarkUpdate(BaseModel):

    is_bookmarked: bool


class MaterialResponse(MaterialBase):

    model_config = ConfigDict(
        from_attributes=True
    )

    material_id: int
    subject_id: int

    file_path: str | None = None