"""
Application-wide constants, enumerations, status transition rules,
and default configuration limits for the Service Booking & Order Management System.
"""

from decimal import Decimal
import enum


# ==========================================
# 1. API & APPLICATION METADATA
# ==========================================

API_V1_PREFIX = "/api/v1"
APP_TITLE = "Service Booking & Order Management API"
APP_VERSION = "1.0.0"

DEFAULT_PAGE_NUMBER = 1
DEFAULT_PAGE_SIZE = 10
MAX_PAGE_SIZE = 100

DEFAULT_CURRENCY = "USD"
MIN_SERVICE_PRICE = Decimal("0.00")
DEFAULT_SERVICE_DURATION_MINUTES = 60
MIN_LEAD_TIME_MINUTES = 30


# ==========================================
# 2. DOMAIN ENUMERATIONS
# ==========================================

class UserRole(str, enum.Enum):
    CUSTOMER = "CUSTOMER"
    ADMIN = "ADMIN"


class BookingStatus(str, enum.Enum):
    PENDING = "PENDING"
    CONFIRMED = "CONFIRMED"
    IN_PROGRESS = "IN_PROGRESS"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"


class ServiceCategory(str, enum.Enum):
    MAINTENANCE = "MAINTENANCE"
    CONSULTATION = "CONSULTATION"
    REPAIR = "REPAIR"
    INSTALLATION = "INSTALLATION"
    OTHER = "OTHER"


# ==========================================
# 3. BOOKING STATE MACHINE & BUSINESS RULES
# ==========================================

# Allowed status transitions for administrative updates
ALLOWED_BOOKING_STATUS_TRANSITIONS: dict[BookingStatus, set[BookingStatus]] = {
    BookingStatus.PENDING: {
        BookingStatus.CONFIRMED,
        BookingStatus.CANCELLED,
    },
    BookingStatus.CONFIRMED: {
        BookingStatus.IN_PROGRESS,
        BookingStatus.CANCELLED,
    },
    BookingStatus.IN_PROGRESS: {
        BookingStatus.COMPLETED,
    },
    BookingStatus.COMPLETED: set(),
    BookingStatus.CANCELLED: set(),
}

# Terminal statuses that cannot be reopened via standard workflows
TERMINAL_BOOKING_STATUSES: frozenset[BookingStatus] = frozenset({
    BookingStatus.COMPLETED,
    BookingStatus.CANCELLED,
})

# Statuses in which a customer is permitted to cancel their own booking
CUSTOMER_CANCELLABLE_STATUSES: frozenset[BookingStatus] = frozenset({
    BookingStatus.PENDING,
    BookingStatus.CONFIRMED,
})

# Statuses that actively occupy a service slot (used for overlap/concurrency checks)
ACTIVE_SLOT_BOOKING_STATUSES: frozenset[BookingStatus] = frozenset({
    BookingStatus.PENDING,
    BookingStatus.CONFIRMED,
    BookingStatus.IN_PROGRESS,
})


# ==========================================
# 4. SECURITY & AUTHENTICATION CONSTANTS
# ==========================================

TOKEN_TYPE_BEARER = "bearer"
JWT_TOKEN_TYPE_ACCESS = "access"
JWT_TOKEN_TYPE_REFRESH = "refresh"

MIN_PASSWORD_LENGTH = 8
MAX_PASSWORD_LENGTH = 128

# Roles allowed to manage services and oversee all bookings
ADMIN_ROLES: frozenset[UserRole] = frozenset({UserRole.ADMIN})


# ==========================================
# 5. CACHE KEYS & TTLs (OPTIONAL REDIS)
# ==========================================

CACHE_KEY_SERVICES_LIST = "services:list"
CACHE_KEY_SERVICE_DETAIL_PREFIX = "services:detail:"
DEFAULT_CACHE_TTL_SECONDS = 300


# ==========================================
# 6. STANDARD ERROR CODES
# ==========================================

class ErrorCode(str, enum.Enum):
    VALIDATION_ERROR = "VALIDATION_ERROR"
    UNAUTHORIZED = "UNAUTHORIZED"
    FORBIDDEN = "FORBIDDEN"
    NOT_FOUND = "NOT_FOUND"
    CONFLICT = "CONFLICT"
    INVALID_STATUS_TRANSITION = "INVALID_STATUS_TRANSITION"
    CANCELLATION_NOT_ALLOWED = "CANCELLATION_NOT_ALLOWED"
    SERVICE_UNAVAILABLE = "SERVICE_UNAVAILABLE"
    SLOT_UNAVAILABLE = "SLOT_UNAVAILABLE"
    INTERNAL_SERVER_ERROR = "INTERNAL_SERVER_ERROR"
