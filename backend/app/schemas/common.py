
from typing import Generic, TypeVar

from pydantic import BaseModel, ConfigDict, Field


T = TypeVar("T")


class BaseSchema(BaseModel):

    model_config = ConfigDict(
        from_attributes=True
    )


class RequestSchema(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )


class MessageResponse(BaseModel):

    message: str


class SuccessResponse(BaseModel):

    success: bool = True
    message: str


class PaginationParams(RequestSchema):

    page: int = Field(
        default=1,
        ge=1
    )

    page_size: int = Field(
        default=20,
        ge=1,
        le=100
    )

    @property
    def offset(self) -> int:

        return (self.page - 1) * self.page_size


class PaginatedResponse(BaseModel, Generic[T]):

    items: list[T]

    total: int = Field(ge=0)

    page: int = Field(ge=1)

    page_size: int = Field(ge=1)

    total_pages: int = Field(ge=0)
