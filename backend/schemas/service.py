"""Service catalog schemas."""
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field

from constants import ServiceCategory


class ServiceCreate(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    description: str = Field(min_length=1)
    category: ServiceCategory
    price: Decimal = Field(ge=0, decimal_places=2)
    duration_minutes: int = Field(gt=0)
    is_active: bool = True


class ServiceUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=150)
    description: str | None = Field(default=None, min_length=1)
    category: ServiceCategory | None = None
    price: Decimal | None = Field(default=None, ge=0, decimal_places=2)
    duration_minutes: int | None = Field(default=None, gt=0)
    is_active: bool | None = None


class ServiceRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str
    category: ServiceCategory
    price: Decimal
    duration_minutes: int
    is_active: bool
    created_at: datetime
    updated_at: datetime


class ServiceDetailRead(ServiceRead):
    created_by_id: int


class ServiceListResponse(BaseModel):
    items: list[ServiceRead]
    total: int
    page: int
    page_size: int
    total_pages: int


class ServiceDeleteResponse(BaseModel):
    message: str
    id: int
    is_active: bool | None = None