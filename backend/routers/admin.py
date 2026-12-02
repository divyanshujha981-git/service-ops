"""Admin operations endpoints."""
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from constants import BookingStatus, ErrorCode, UserRole
from database import get_db
from dependencies.auth import require_admin
from dependencies.pagination import pagination
from helpers import (
    build_pagination_meta,
    ensure_utc,
    validate_booking_status_transition,
)
from models import Booking, BookingStatusHistory, User
from schemas.booking import BookingDetailRead, BookingListResponse, BookingStatusUpdate
from schemas.admin import UserListResponse
from routers.bookings import _to_booking_read

router = APIRouter(prefix="/admin", tags=["Admin Operations"])


@router.get("/bookings", response_model=BookingListResponse)
def admin_list_bookings(
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
    pagination_params: tuple[int, int, int] = Depends(pagination),
    status_filter: BookingStatus | None = Query(default=None, alias="status"),
    service_id: int | None = Query(default=None),
    customer_id: int | None = Query(default=None),
    from_date: str | None = Query(default=None), # Using str to avoid parsing issues if empty
    to_date: str | None = Query(default=None),
    sort_by: str = Query(default="created_at", pattern="^(created_at|scheduled_at)$"),
    sort_order: str = Query(default="desc", pattern="^(asc|desc)$"),
):
    page, page_size, offset = pagination_params
    stmt = select(Booking)

    if status_filter:
        stmt = stmt.where(Booking.status == status_filter)
    if service_id:
        stmt = stmt.where(Booking.service_id == service_id)
    if customer_id:
        stmt = stmt.where(Booking.customer_id == customer_id)
    if from_date:
        stmt = stmt.where(Booking.scheduled_at >= ensure_utc(from_date))
    if to_date:
        stmt = stmt.where(Booking.scheduled_at <= ensure_utc(to_date))

    count_stmt = select(func.count()).select_from(stmt.subquery())
    total = db.scalar(count_stmt) or 0

    sort_col = getattr(Booking, sort_by)
    stmt = stmt.order_by(sort_col.desc() if sort_order == "desc" else sort_col.asc())
    stmt = stmt.offset(offset).limit(page_size)
    bookings = db.scalars(stmt).all()

    return {
        "items": [_to_booking_read(b) for b in bookings],
        "total": total,
        **build_pagination_meta(total, page, page_size),
    }


@router.get("/bookings/{booking_id}", response_model=BookingDetailRead)
def admin_get_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    booking = db.get(Booking, booking_id)
    if not booking:
        raise HTTPException(
            status.HTTP_404_NOT_FOUND,
            "Booking not found",
            headers={"X-Error-Code": ErrorCode.NOT_FOUND.value},
        )

    return BookingDetailRead(
        id=booking.id,
        customer_id=booking.customer_id,
        service_id=booking.service_id,
        service_title=booking.service.title,
        scheduled_at=booking.scheduled_at,
        notes=booking.notes,
        total_price=booking.total_price,
        status=booking.status,
        created_at=booking.created_at,
        updated_at=booking.updated_at,
        cancellation_reason=booking.cancellation_reason,
        customer=booking.customer,
        service=booking.service,
        status_history=booking.status_history,
    )


@router.patch("/bookings/{booking_id}/status", response_model=BookingDetailRead)
def update_booking_status(
    booking_id: int,
    payload: BookingStatusUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    # Row-level lock to prevent concurrent status transition race conditions
    booking = db.execute(
        select(Booking).where(Booking.id == booking_id).with_for_update()
    ).scalar_one_or_none()

    if not booking:
        raise HTTPException(
            status.HTTP_404_NOT_FOUND,
            "Booking not found",
            headers={"X-Error-Code": ErrorCode.NOT_FOUND.value},
        )

    try:
        validate_booking_status_transition(booking.status, payload.status)
    except ValueError as e:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            str(e),
            headers={"X-Error-Code": ErrorCode.INVALID_STATUS_TRANSITION.value},
        )

    previous_status = booking.status
    booking.status = payload.status

    # If cancelling, record the reason
    if payload.status == BookingStatus.CANCELLED and payload.reason:
        booking.cancellation_reason = payload.reason

    db.add(
        BookingStatusHistory(
            booking_id=booking.id,
            changed_by_id=admin.id,
            previous_status=previous_status,
            new_status=payload.status,
            reason=payload.reason or f"Status updated to {payload.status.value} by admin",
        )
    )
    db.commit()
    db.refresh(booking)

    return BookingDetailRead(
        id=booking.id,
        customer_id=booking.customer_id,
        service_id=booking.service_id,
        service_title=booking.service.title,
        scheduled_at=booking.scheduled_at,
        notes=booking.notes,
        total_price=booking.total_price,
        status=booking.status,
        created_at=booking.created_at,
        updated_at=booking.updated_at,
        cancellation_reason=booking.cancellation_reason,
        customer=booking.customer,
        service=booking.service,
        status_history=booking.status_history,
    )


@router.get("/users", response_model=UserListResponse)
def admin_list_users(
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
    pagination_params: tuple[int, int, int] = Depends(pagination),
    role: UserRole | None = Query(default=None),
    search: str | None = Query(default=None),
    is_active: bool | None = Query(default=None),
):
    page, page_size, offset = pagination_params
    stmt = select(User)

    if role:
        stmt = stmt.where(User.role == role)
    if is_active is not None:
        stmt = stmt.where(User.is_active == is_active)
    if search:
        term = f"%{search}%"
        stmt = stmt.where(
            (User.full_name.ilike(term)) | (User.email.ilike(term))
        )

    count_stmt = select(func.count()).select_from(stmt.subquery())
    total = db.scalar(count_stmt) or 0

    stmt = stmt.order_by(User.created_at.desc()).offset(offset).limit(page_size)
    users = db.scalars(stmt).all()

    return {
        "items": users,
        "total": total,
        **build_pagination_meta(total, page, page_size),
    }