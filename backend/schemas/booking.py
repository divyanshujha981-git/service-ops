"""Booking request/response schemas."""
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field

from constants import BookingStatus


class BookingCreate(BaseModel):
    service_id: int
    scheduled_at: datetime
    notes: str | None = Field(default=None, max_length=2000)


class BookingCancelRequest(BaseModel):
    cancellation_reason: str | None = Field(default=None, max_length=500)


class BookingStatusUpdate(BaseModel):
    status: BookingStatus
    reason: str | None = Field(default=None, max_length=500)


class BookingStatusHistoryRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    previous_status: BookingStatus | None
    new_status: BookingStatus
    reason: str | None
    created_at: datetime


class ServiceSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    category: str
    duration_minutes: int


class CustomerSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    full_name: str
    email: str
    phone: str | None


class BookingRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    customer_id: int
    service_id: int
    service_title: str  # computed in router
    scheduled_at: datetime
    notes: str | None
    total_price: Decimal
    status: BookingStatus
    created_at: datetime
    updated_at: datetime


class BookingDetailRead(BookingRead):
    customer: CustomerSummary
    service: ServiceSummary
    status_history: list[BookingStatusHistoryRead]
    cancellation_reason: str | None


class BookingListResponse(BaseModel):
    items: list[BookingRead]
    total: int
    page: int
    page_size: int
    total_pages: int