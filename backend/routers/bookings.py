"""Customer booking endpoints."""
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from constants import (
    ACTIVE_SLOT_BOOKING_STATUSES,
    BookingStatus,
    ErrorCode,
    MIN_LEAD_TIME_MINUTES,
)
from database import get_db
from dependencies.auth import get_current_user
from dependencies.pagination import pagination
from helpers import (
    build_pagination_meta,
    can_access_booking,
    can_customer_cancel_booking,
    compute_booking_end_time,
    ensure_utc,
    time_ranges_overlap,
    validate_booking_schedule,
    validate_booking_status_transition,
)
from models import Booking, BookingStatusHistory, Service, User
from schemas.booking import (
    BookingCancelRequest,
    BookingCreate,
    BookingDetailRead,
    BookingListResponse,
    BookingRead,
)

router = APIRouter(prefix="/bookings", tags=["Bookings"])


def _to_booking_read(booking: Booking) -> BookingRead:
    return BookingRead(
        id=booking.id,
        customer_id=booking.customer_id,
        service_id=booking.service_id,
        service_title=booking.service.title if booking.service else "Unknown",
        scheduled_at=booking.scheduled_at,
        notes=booking.notes,
        total_price=booking.total_price,
        status=booking.status,
        created_at=booking.created_at,
        updated_at=booking.updated_at,
    )


@router.post("", response_model=BookingRead, status_code=status.HTTP_201_CREATED)
def create_booking(
    payload: BookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    service = db.get(Service, payload.service_id)
    if not service or not service.is_active:
        raise HTTPException(
            status.HTTP_404_NOT_FOUND,
            "Service not available",
            headers={"X-Error-Code": ErrorCode.NOT_FOUND.value},
        )

    # Ensure timezone-aware and min lead time
    scheduled_at = validate_booking_schedule(payload.scheduled_at)
    end_at = compute_booking_end_time(scheduled_at, service.duration_minutes)

    # Overlap check
    candidates = db.scalars(
        select(Booking).where(
            Booking.service_id == service.id,
            Booking.status.in_(ACTIVE_SLOT_BOOKING_STATUSES),
        )
    ).all()

    for existing in candidates:
        existing_end = compute_booking_end_time(
            existing.scheduled_at, service.duration_minutes
        )
        if time_ranges_overlap(
            scheduled_at, end_at, existing.scheduled_at, existing_end
        ):
            raise HTTPException(
                status.HTTP_409_CONFLICT,
                "Requested slot conflicts with an existing booking",
                headers={"X-Error-Code": ErrorCode.SLOT_UNAVAILABLE.value},
            )

    booking = Booking(
        customer_id=current_user.id,
        service_id=service.id,
        scheduled_at=scheduled_at,
        notes=payload.notes,
        total_price=service.price,  # price snapshot
        status=BookingStatus.PENDING,
    )
    db.add(booking)
    db.flush()

    db.add(
        BookingStatusHistory(
            booking_id=booking.id,
            changed_by_id=current_user.id,
            previous_status=None,
            new_status=BookingStatus.PENDING,
            reason="Booking created by customer",
        )
    )
    db.commit()
    db.refresh(booking)
    return _to_booking_read(booking)


@router.get("", response_model=BookingListResponse)
def list_my_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    pagination_params: tuple[int, int, int] = Depends(pagination),
    status_filter: BookingStatus | None = Query(default=None, alias="status"),
    from_date: datetime | None = Query(default=None),
    to_date: datetime | None = Query(default=None),
    sort_by: str = Query(default="scheduled_at", pattern="^(scheduled_at|created_at)$"),
    sort_order: str = Query(default="desc", pattern="^(asc|desc)$"),
):
    page, page_size, offset = pagination_params

    stmt = select(Booking).where(Booking.customer_id == current_user.id)

    if status_filter:
        stmt = stmt.where(Booking.status == status_filter)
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


@router.get("/{booking_id}", response_model=BookingDetailRead)
def get_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    booking = db.get(Booking, booking_id)
    if not booking:
        raise HTTPException(
            status.HTTP_404_NOT_FOUND,
            "Booking not found",
            headers={"X-Error-Code": ErrorCode.NOT_FOUND.value},
        )

    if not can_access_booking(current_user.id, current_user.role, booking.customer_id):
        raise HTTPException(
            status.HTTP_403_FORBIDDEN,
            "You do not have access to this booking",
            headers={"X-Error-Code": ErrorCode.FORBIDDEN.value},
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


@router.patch("/{booking_id}/cancel", response_model=BookingDetailRead)
def cancel_booking(
    booking_id: int,
    payload: BookingCancelRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    booking = db.get(Booking, booking_id)
    if not booking:
        raise HTTPException(
            status.HTTP_404_NOT_FOUND,
            "Booking not found",
            headers={"X-Error-Code": ErrorCode.NOT_FOUND.value},
        )

    if booking.customer_id != current_user.id:
        raise HTTPException(
            status.HTTP_403_FORBIDDEN,
            "You can only cancel your own bookings",
            headers={"X-Error-Code": ErrorCode.FORBIDDEN.value},
        )

    can_cancel, reason = can_customer_cancel_booking(
        booking.status, booking.scheduled_at
    )
    if not can_cancel:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            reason,
            headers={"X-Error-Code": ErrorCode.CANCELLATION_NOT_ALLOWED.value},
        )

    previous = booking.status
    booking.status = BookingStatus.CANCELLED
    booking.cancellation_reason = payload.cancellation_reason

    db.add(
        BookingStatusHistory(
            booking_id=booking.id,
            changed_by_id=current_user.id,
            previous_status=previous,
            new_status=BookingStatus.CANCELLED,
            reason=payload.cancellation_reason or "Cancelled by customer",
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