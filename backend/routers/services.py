"""Service catalog endpoints."""
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from constants import ErrorCode, ServiceCategory
from database import get_db
from dependencies.auth import require_admin
from dependencies.pagination import pagination
from helpers import build_pagination_meta
from models import Booking, Service, User
from schemas.service import (
    ServiceCreate,
    ServiceDeleteResponse,
    ServiceDetailRead,
    ServiceListResponse,
    ServiceRead,
    ServiceUpdate,
)

router = APIRouter(prefix="/services", tags=["Services"])


@router.get("", response_model=ServiceListResponse)
def list_services(
    db: Session = Depends(get_db),
    pagination_params: tuple[int, int, int] = Depends(pagination),
    search: str | None = Query(default=None, description="Search title/description"),
    category: ServiceCategory | None = Query(default=None),
    min_price: Decimal | None = Query(default=None, ge=0),
    max_price: Decimal | None = Query(default=None, ge=0),
    is_active: bool | None = Query(default=None),
    sort_by: str = Query(default="created_at", pattern="^(price|title|created_at)$"),
    sort_order: str = Query(default="desc", pattern="^(asc|desc)$"),
):
    page, page_size, offset = pagination_params

    stmt = select(Service)
    # Public users should only see active services, but we can't easily know if they are admin here without a token.
    # For simplicity, if is_active is not provided, default to only showing active for now, or show all.
    if is_active is not None:
        stmt = stmt.where(Service.is_active == is_active)

    if search:
        term = f"%{search}%"
        stmt = stmt.where(or_(Service.title.ilike(term), Service.description.ilike(term)))
    if category:
        stmt = stmt.where(Service.category == category)
    if min_price is not None:
        stmt = stmt.where(Service.price >= min_price)
    if max_price is not None:
        stmt = stmt.where(Service.price <= max_price)

    # Count total before applying limit/offset
    count_stmt = select(func.count()).select_from(stmt.subquery())
    total = db.scalar(count_stmt) or 0

    # Sorting
    sort_col = getattr(Service, sort_by)
    stmt = stmt.order_by(sort_col.desc() if sort_order == "desc" else sort_col.asc())

    # Pagination
    stmt = stmt.offset(offset).limit(page_size)
    items = db.scalars(stmt).all()

    return {
        "items": items,
        "total": total,
        **build_pagination_meta(total, page, page_size),
    }


@router.get("/{service_id}", response_model=ServiceDetailRead)
def get_service(service_id: int, db: Session = Depends(get_db)):
    service = db.get(Service, service_id)
    if not service:
        raise HTTPException(
            status.HTTP_404_NOT_FOUND,
            "Service not found",
            headers={"X-Error-Code": ErrorCode.NOT_FOUND.value},
        )
    return service


@router.post("", response_model=ServiceDetailRead, status_code=status.HTTP_201_CREATED)
def create_service(
    payload: ServiceCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    service = Service(
        **payload.model_dump(),
        created_by_id=admin.id,
    )
    db.add(service)
    db.commit()
    db.refresh(service)
    return service


@router.patch("/{service_id}", response_model=ServiceDetailRead)
def update_service(
    service_id: int,
    payload: ServiceUpdate,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    service = db.get(Service, service_id)
    if not service:
        raise HTTPException(
            status.HTTP_404_NOT_FOUND,
            "Service not found",
            headers={"X-Error-Code": ErrorCode.NOT_FOUND.value},
        )

    update_data = payload.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(service, key, value)

    db.commit()
    db.refresh(service)
    return service


@router.delete("/{service_id}", response_model=ServiceDeleteResponse)
def delete_service(
    service_id: int,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    service = db.get(Service, service_id)
    if not service:
        raise HTTPException(
            status.HTTP_404_NOT_FOUND,
            "Service not found",
            headers={"X-Error-Code": ErrorCode.NOT_FOUND.value},
        )

    # Check for existing bookings to decide between hard delete and soft delete
    has_bookings = db.scalar(
        select(func.count()).select_from(Booking).where(Booking.service_id == service.id)
    ) > 0

    if has_bookings:
        service.is_active = False
        db.commit()
        return {
            "message": "Service deactivated because existing bookings reference it.",
            "id": service.id,
            "is_active": service.is_active,
        }

    db.delete(service)
    db.commit()
    return {"message": "Service deleted.", "id": service_id, "is_active": None}