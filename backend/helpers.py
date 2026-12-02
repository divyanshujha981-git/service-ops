"""
Reusable backend helper functions for password hashing, JWT token management,
booking state machine validation, pagination, and authorization checks.
"""

from datetime import datetime, timedelta, timezone
import hashlib
import math
import re
import secrets
from typing import Any, Optional

from jose import JWTError, jwt
from passlib.context import CryptContext

from constants import (
    ALLOWED_BOOKING_STATUS_TRANSITIONS,
    BookingStatus,
    CUSTOMER_CANCELLABLE_STATUSES,
    DEFAULT_PAGE_NUMBER,
    DEFAULT_PAGE_SIZE,
    JWT_TOKEN_TYPE_ACCESS,
    JWT_TOKEN_TYPE_REFRESH,
    MAX_PAGE_SIZE,
    MIN_LEAD_TIME_MINUTES,
    MIN_PASSWORD_LENGTH,
    UserRole,
)


# ==========================================
# 1. PASSWORD HASHING & VALIDATION
# ==========================================

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(plain_password: str) -> str:
    """Hash a plaintext password using bcrypt."""
    return pwd_context.hash(plain_password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a plaintext password against its stored bcrypt hash."""
    return pwd_context.verify(plain_password, hashed_password)


def validate_password_strength(password: str) -> tuple[bool, Optional[str]]:
    """
    Validate minimum password complexity rules.
    Returns (True, None) if valid, or (False, reason) if invalid.
    """
    if len(password) < MIN_PASSWORD_LENGTH:
        return False, f"Password must be at least {MIN_PASSWORD_LENGTH} characters long."
    if not re.search(r"[A-Za-z]", password):
        return False, "Password must contain at least one letter."
    if not re.search(r"\d", password):
        return False, "Password must contain at least one digit."
    return True, None


# ==========================================
# 2. JWT & REFRESH TOKEN HELPERS
# ==========================================

def create_access_token(
    subject: str | int,
    role: UserRole | str,
    secret_key: str,
    algorithm: str = "HS256",
    expires_delta: Optional[timedelta] = None,
) -> str:
    """Create a signed JWT access token containing user ID (sub) and role."""
    now = datetime.now(timezone.utc)
    expire = now + (expires_delta or timedelta(minutes=30))
    role_value = role.value if isinstance(role, UserRole) else str(role)

    payload: dict[str, Any] = {
        "sub": str(subject),
        "role": role_value,
        "type": JWT_TOKEN_TYPE_ACCESS,
        "iat": int(now.timestamp()),
        "exp": int(expire.timestamp()),
    }
    return jwt.encode(payload, secret_key, algorithm=algorithm)


def create_refresh_token(
    subject: str | int,
    secret_key: str,
    algorithm: str = "HS256",
    expires_delta: Optional[timedelta] = None,
) -> tuple[str, str, datetime]:
    """
    Create a signed JWT refresh token alongside its SHA-256 hash and expiry timestamp
    for secure database persistence.
    """
    now = datetime.now(timezone.utc)
    expire = now + (expires_delta or timedelta(days=7))

    payload: dict[str, Any] = {
        "sub": str(subject),
        "type": JWT_TOKEN_TYPE_REFRESH,
        "jti": secrets.token_hex(16),
        "iat": int(now.timestamp()),
        "exp": int(expire.timestamp()),
    }
    raw_token = jwt.encode(payload, secret_key, algorithm=algorithm)
    return raw_token, hash_token(raw_token), expire


def decode_jwt_token(
    token: str,
    secret_key: str,
    algorithms: Optional[list[str]] = None,
) -> dict[str, Any]:
    """
    Decode and validate a JWT token.
    Raises ValueError if the token is expired, malformed, or invalid.
    """
    try:
        return jwt.decode(token, secret_key, algorithms=algorithms or ["HS256"])
    except JWTError as exc:
        raise ValueError("Invalid or expired authentication token.") from exc


def hash_token(raw_token: str) -> str:
    """Generate a SHA-256 hex digest for storing refresh tokens safely."""
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


# ==========================================
# 3. BOOKING STATE MACHINE & SCHEDULING HELPERS
# ==========================================

def can_transition_booking_status(
    current_status: BookingStatus,
    target_status: BookingStatus,
) -> bool:
    """Check whether transitioning from current_status to target_status is allowed."""
    allowed_targets = ALLOWED_BOOKING_STATUS_TRANSITIONS.get(current_status, set())
    return target_status in allowed_targets


def validate_booking_status_transition(
    current_status: BookingStatus,
    target_status: BookingStatus,
) -> None:
    """
    Validate a booking status transition and raise a descriptive ValueError if invalid.
    """
    if current_status == target_status:
        raise ValueError(f"Booking is already in '{current_status.value}' status.")

    if not can_transition_booking_status(current_status, target_status):
        allowed = sorted(s.value for s in ALLOWED_BOOKING_STATUS_TRANSITIONS.get(current_status, set()))
        allowed_str = ", ".join(allowed) if allowed else "none (terminal state)"
        raise ValueError(
            f"Cannot transition booking from '{current_status.value}' to '{target_status.value}'. "
            f"Allowed next states: {allowed_str}."
        )


def can_customer_cancel_booking(
    status: BookingStatus,
    scheduled_at: datetime,
    now: Optional[datetime] = None,
    min_notice_minutes: int = 0,
) -> tuple[bool, Optional[str]]:
    """
    Determine whether a customer is eligible to cancel a booking based on its current
    status and optional minimum cancellation notice before scheduled_at.
    """
    if status not in CUSTOMER_CANCELLABLE_STATUSES:
        return False, f"Bookings with status '{status.value}' cannot be cancelled."

    current_time = now or datetime.now(timezone.utc)
    scheduled_utc = ensure_utc(scheduled_at)

    if scheduled_utc <= current_time:
        return False, "Past or already-started bookings cannot be cancelled."

    if min_notice_minutes > 0 and (scheduled_utc - current_time) < timedelta(minutes=min_notice_minutes):
        return False, f"Bookings must be cancelled at least {min_notice_minutes} minutes in advance."

    return True, None


def validate_booking_schedule(
    scheduled_at: datetime,
    now: Optional[datetime] = None,
    min_lead_minutes: int = MIN_LEAD_TIME_MINUTES,
) -> datetime:
    """
    Ensure scheduled_at is timezone-aware (UTC) and satisfies the minimum advance lead time.
    """
    current_time = now or datetime.now(timezone.utc)
    scheduled_utc = ensure_utc(scheduled_at)

    if scheduled_utc < current_time + timedelta(minutes=min_lead_minutes):
        raise ValueError(
            f"Booking must be scheduled at least {min_lead_minutes} minutes in the future."
        )
    return scheduled_utc


def compute_booking_end_time(scheduled_at: datetime, duration_minutes: int) -> datetime:
    """Compute the end timestamp of a booking given its start time and service duration."""
    if duration_minutes <= 0:
        raise ValueError("Service duration must be greater than zero.")
    return ensure_utc(scheduled_at) + timedelta(minutes=duration_minutes)


def time_ranges_overlap(
    start_a: datetime,
    end_a: datetime,
    start_b: datetime,
    end_b: datetime,
) -> bool:
    """Return True if two half-open intervals [start_a, end_a) and [start_b, end_b) overlap."""
    a_start, a_end = ensure_utc(start_a), ensure_utc(end_a)
    b_start, b_end = ensure_utc(start_b), ensure_utc(end_b)
    return a_start < b_end and b_start < a_end


# ==========================================
# 4. PAGINATION, AUTHORIZATION & DATETIME UTILITIES
# ==========================================

def ensure_utc(dt: datetime) -> datetime:
    """Normalize a datetime object to timezone-aware UTC."""
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def normalize_email(email: str) -> str:
    """Trim whitespace and lowercase an email address for consistent lookups."""
    return email.strip().lower()


def normalize_pagination(
    page: int = DEFAULT_PAGE_NUMBER,
    page_size: int = DEFAULT_PAGE_SIZE,
) -> tuple[int, int, int]:
    """
    Clamp page and page_size to safe bounds and return (page, page_size, offset).
    """
    safe_page = max(1, page)
    safe_size = min(max(1, page_size), MAX_PAGE_SIZE)
    offset = (safe_page - 1) * safe_size
    return safe_page, safe_size, offset


def build_pagination_meta(total_items: int, page: int, page_size: int) -> dict[str, int]:
    """Build standard pagination metadata dictionary for list responses."""
    safe_total = max(0, total_items)
    total_pages = math.ceil(safe_total / page_size) if page_size > 0 else 0
    return {
        "total": safe_total,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages,
    }


def can_access_booking(
    requester_id: int,
    requester_role: UserRole | str,
    booking_customer_id: int,
) -> bool:
    """Return True if the requester is an ADMIN or the customer who owns the booking."""
    role_val = requester_role.value if isinstance(requester_role, UserRole) else str(requester_role)
    if role_val == UserRole.ADMIN.value:
        return True
    return requester_id == booking_customer_id
