# REST API Documentation

**Project:** Service Booking & Order Management System  
**Base URL:** `/api/v1`  
**Interactive Docs:** Swagger UI (`/docs`) | ReDoc (`/redoc`)  
**Content Type:** `application/json`

---

## 1. Authentication & Authorization

The API uses **JWT (JSON Web Token) Bearer Authentication** with **Role-Based Access Control (RBAC)**.

* **Roles:** `CUSTOMER`, `ADMIN`
* **Authorization Header:**
  ```http
  Authorization: Bearer <access_token>
  ```

### Standard HTTP Status Codes

| Status Code | Meaning | When Returned |
| :--- | :--- | :--- |
| `200 OK` | Success | Successful read (`GET`), update (`PUT`/`PATCH`), or login. |
| `201 Created` | Resource Created | Successful registration or creation of a service/booking. |
| `204 No Content` | Deleted | Successful hard deletion with no response body. |
| `400 Bad Request` | Business Rule Error | Invalid booking status transition or ineligible cancellation. |
| `401 Unauthorized` | Unauthenticated | Missing, malformed, or expired JWT token. |
| `403 Forbidden` | Unauthorized | Authenticated user lacks the required role (`ADMIN`) or resource ownership. |
| `404 Not Found` | Missing Resource | Requested user, service, or booking ID does not exist. |
| `409 Conflict` | Resource Conflict | Duplicate email during registration or time-slot conflict. |
| `422 Unprocessable Entity` | Validation Error | Pydantic schema validation failure (invalid types, negative price, etc.). |

### Standard Error Response Format

All error responses follow a centralized, consistent structure:

```json
{
  "detail": "Cannot transition booking from COMPLETED to CANCELLED.",
  "error_code": "INVALID_STATUS_TRANSITION"
}
```

### Standard Pagination Envelope

List endpoints return paginated results using a consistent envelope:

```json
{
  "items": [],
  "total": 42,
  "page": 1,
  "page_size": 10,
  "total_pages": 5
}
```

---

## 2. Authentication Module (`/api/v1/auth`)

### 2.1 Register User
Creates a new user account with the default `CUSTOMER` role.

* **Endpoint:** `POST /api/v1/auth/register`
* **Access:** Public
* **Request Body:**
  ```json
  {
    "email": "jane.doe@example.com",
    "full_name": "Jane Doe",
    "phone": "+1-555-0199",
    "password": "StrongPassword123!"
  }
  ```
* **Response (`201 Created`):**
  ```json
  {
    "id": 1,
    "email": "jane.doe@example.com",
    "full_name": "Jane Doe",
    "phone": "+1-555-0199",
    "role": "CUSTOMER",
    "is_active": true,
    "created_at": "2026-12-02T07:30:00Z"
  }
  ```

### 2.2 Login
Authenticates a user and issues a JWT access token (and optional refresh token).

* **Endpoint:** `POST /api/v1/auth/login`
* **Access:** Public
* **Request Body:**
  ```json
  {
    "email": "jane.doe@example.com",
    "password": "StrongPassword123!"
  }
  ```
* **Response (`200 OK`):**
  ```json
  {
    "access_token": "eyJhbGciOiJIUzI1NiIs...",
    "refresh_token": "d9f8a7b6c5e4...",
    "token_type": "bearer",
    "expires_in": 1800,
    "user": {
      "id": 1,
      "email": "jane.doe@example.com",
      "full_name": "Jane Doe",
      "role": "CUSTOMER"
    }
  }
  ```

### 2.3 Get Current User Profile
Returns the profile of the currently authenticated user.

* **Endpoint:** `GET /api/v1/auth/me`
* **Access:** Authenticated (`CUSTOMER` or `ADMIN`)
* **Response (`200 OK`):**
  ```json
  {
    "id": 1,
    "email": "jane.doe@example.com",
    "full_name": "Jane Doe",
    "phone": "+1-555-0199",
    "role": "CUSTOMER",
    "is_active": true,
    "created_at": "2026-12-02T07:30:00Z",
    "updated_at": "2026-12-02T07:30:00Z"
  }
  ```

### 2.4 Refresh Access Token *(Optional Bonus)*
Exchanges a valid, unrevoked refresh token for a rotated access/refresh token pair.

* **Endpoint:** `POST /api/v1/auth/refresh`
* **Access:** Public (requires valid refresh token)
* **Request Body:**
  ```json
  {
    "refresh_token": "d9f8a7b6c5e4..."
  }
  ```
* **Response (`200 OK`):** Same token payload as `POST /api/v1/auth/login`.

### 2.5 Logout *(Optional Bonus)*
Revokes the provided refresh token so it can no longer be used.

* **Endpoint:** `POST /api/v1/auth/logout`
* **Access:** Authenticated (`CUSTOMER` or `ADMIN`)
* **Request Body:**
  ```json
  {
    "refresh_token": "d9f8a7b6c5e4..."
  }
  ```
* **Response (`200 OK`):**
  ```json
  {
    "message": "Successfully logged out."
  }
  ```

---

## 3. Services Module (`/api/v1/services`)

### 3.1 List & Search Services
Retrieves a paginated list of services. Customers see active services (`is_active=true`) by default; administrators can filter across both active and inactive services.

* **Endpoint:** `GET /api/v1/services`
* **Access:** Public / Authenticated
* **Query Parameters:**
  * `search` *(string, optional)*: Case-insensitive keyword search on `title` and `description`.
  * `category` *(enum, optional)*: Filter by `MAINTENANCE`, `CONSULTATION`, `REPAIR`, `INSTALLATION`, `OTHER`.
  * `min_price` / `max_price` *(decimal, optional)*: Filter by price range.
  * `is_active` *(boolean, optional)*: Filter availability status (Admin only; defaults to `true` for customers).
  * `sort_by` *(string, optional, default: `created_at`)*: `price`, `title`, `created_at`.
  * `sort_order` *(string, optional, default: `desc`)*: `asc` or `desc`.
  * `page` *(int, default: `1`)*, `page_size` *(int, default: `10`, max: `100`)*.
* **Response (`200 OK`):**
  ```json
  {
    "items": [
      {
        "id": 10,
        "title": "AC Deep Cleaning & Tune-Up",
        "description": "Complete indoor/outdoor unit wash, filter sanitization, and refrigerant check.",
        "category": "MAINTENANCE",
        "price": "85.00",
        "duration_minutes": 90,
        "is_active": true,
        "created_at": "2026-12-01T10:00:00Z"
      }
    ],
    "total": 1,
    "page": 1,
    "page_size": 10,
    "total_pages": 1
  }
  ```

### 3.2 Get Service Details
Retrieves full details of a single service by ID.

* **Endpoint:** `GET /api/v1/services/{service_id}`
* **Access:** Public / Authenticated
* **Response (`200 OK`):**
  ```json
  {
    "id": 10,
    "title": "AC Deep Cleaning & Tune-Up",
    "description": "Complete indoor/outdoor unit wash, filter sanitization, and refrigerant check.",
    "category": "MAINTENANCE",
    "price": "85.00",
    "duration_minutes": 90,
    "is_active": true,
    "created_by_id": 2,
    "created_at": "2026-12-01T10:00:00Z",
    "updated_at": "2026-12-01T10:00:00Z"
  }
  ```

### 3.3 Create Service *(Admin Only)*
Creates a new bookable service in the catalog.

* **Endpoint:** `POST /api/v1/services`
* **Access:** `ADMIN`
* **Request Body:**
  ```json
  {
    "title": "AC Deep Cleaning & Tune-Up",
    "description": "Complete indoor/outdoor unit wash, filter sanitization, and refrigerant check.",
    "category": "MAINTENANCE",
    "price": 85.00,
    "duration_minutes": 90,
    "is_active": true
  }
  ```
* **Response (`201 Created`):** Returns the created service object.

### 3.4 Update Service *(Admin Only)*
Updates service details, pricing, duration, or availability (`is_active`).

* **Endpoint:** `PATCH /api/v1/services/{service_id}` *(or `PUT`)*
* **Access:** `ADMIN`
* **Request Body (Partial Update):**
  ```json
  {
    "price": 95.00,
    "is_active": true
  }
  ```
* **Response (`200 OK`):** Returns the updated service object.

### 3.5 Delete or Deactivate Service *(Admin Only)*
Deletes a service if it has no associated bookings, or soft-deactivates it (`is_active = false`) if existing bookings reference it.

* **Endpoint:** `DELETE /api/v1/services/{service_id}`
* **Access:** `ADMIN`
* **Response (`200 OK` or `204 No Content`):**
  ```json
  {
    "message": "Service deactivated because existing bookings reference it.",
    "id": 10,
    "is_active": false
  }
  ```

---

## 4. Customer Bookings Module (`/api/v1/bookings`)

### 4.1 Create Booking
Creates a new booking in `PENDING` status for an active service and captures the current service price as `total_price`.

* **Endpoint:** `POST /api/v1/bookings`
* **Access:** `CUSTOMER`
* **Validation Rules:**
  * Target service must exist and have `is_active = true`.
  * `scheduled_at` must be in the future (timezone-aware ISO 8601 timestamp).
* **Request Body:**
  ```json
  {
    "service_id": 10,
    "scheduled_at": "2026-12-10T14:00:00Z",
    "notes": "Please call upon arrival at the main gate."
  }
  ```
* **Response (`201 Created`):**
  ```json
  {
    "id": 101,
    "customer_id": 1,
    "service_id": 10,
    "service_title": "AC Deep Cleaning & Tune-Up",
    "scheduled_at": "2026-12-10T14:00:00Z",
    "notes": "Please call upon arrival at the main gate.",
    "total_price": "85.00",
    "status": "PENDING",
    "created_at": "2026-12-02T08:00:00Z",
    "updated_at": "2026-12-02T08:00:00Z"
  }
  ```

### 4.2 List My Bookings
Retrieves the authenticated customer's personal booking history.

* **Endpoint:** `GET /api/v1/bookings`
* **Access:** `CUSTOMER`
* **Query Parameters:**
  * `status` *(enum, optional)*: `PENDING`, `CONFIRMED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`.
  * `from_date` / `to_date` *(datetime, optional)*: Filter by `scheduled_at` range.
  * `sort_by` *(string, default: `scheduled_at`)*, `sort_order` *(string, default: `desc`)*.
  * `page` *(int, default: `1`)*, `page_size` *(int, default: `10`)*.
* **Response (`200 OK`):** Paginated list of booking objects belonging strictly to `current_user.id`.

### 4.3 Get Booking Details
Retrieves detailed information for a single booking, including optional status transition history.

* **Endpoint:** `GET /api/v1/bookings/{booking_id}`
* **Access:** `CUSTOMER` (must own the booking) or `ADMIN`
* **Response (`200 OK`):**
  ```json
  {
    "id": 101,
    "customer": {
      "id": 1,
      "full_name": "Jane Doe",
      "email": "jane.doe@example.com",
      "phone": "+1-555-0199"
    },
    "service": {
      "id": 10,
      "title": "AC Deep Cleaning & Tune-Up",
      "category": "MAINTENANCE",
      "duration_minutes": 90
    },
    "scheduled_at": "2026-12-10T14:00:00Z",
    "notes": "Please call upon arrival at the main gate.",
    "cancellation_reason": null,
    "total_price": "85.00",
    "status": "CONFIRMED",
    "status_history": [
      {
        "previous_status": null,
        "new_status": "PENDING",
        "reason": "Booking created by customer",
        "created_at": "2026-12-02T08:00:00Z"
      },
      {
        "previous_status": "PENDING",
        "new_status": "CONFIRMED",
        "reason": "Technician assigned",
        "created_at": "2026-12-02T09:15:00Z"
      }
    ],
    "created_at": "2026-12-02T08:00:00Z",
    "updated_at": "2026-12-02T09:15:00Z"
  }
  ```

### 4.4 Cancel Eligible Booking
Allows the owning customer to cancel a booking if its current status is `PENDING` or `CONFIRMED`.

* **Endpoint:** `PATCH /api/v1/bookings/{booking_id}/cancel`
* **Access:** `CUSTOMER` (booking owner only; returns `403` for other customers)
* **Business Rules:**
  * Allowed only when `status` is `PENDING` or `CONFIRMED`.
  * Returns `400 Bad Request` if `status` is `IN_PROGRESS`, `COMPLETED`, or already `CANCELLED`.
* **Request Body:**
  ```json
  {
    "cancellation_reason": "Schedule conflict, will rebook next week."
  }
  ```
* **Response (`200 OK`):** Returns the updated booking with `"status": "CANCELLED"`.

---

## 5. Admin Operations Module (`/api/v1/admin`)

All endpoints under `/api/v1/admin` require a valid JWT token with `"role": "ADMIN"` (otherwise `403 Forbidden`).

### 5.1 List All Customer Bookings
Retrieves all bookings across all customers with filtering and sorting.

* **Endpoint:** `GET /api/v1/admin/bookings`
* **Access:** `ADMIN`
* **Query Parameters:**
  * `status` *(enum, optional)*: Filter by `PENDING`, `CONFIRMED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`.
  * `service_id` *(int, optional)*: Filter by service.
  * `customer_id` *(int, optional)*: Filter by customer.
  * `from_date` / `to_date` *(datetime, optional)*: Filter bookings by `scheduled_at` date range.
  * `sort_by` *(string, default: `created_at`)*, `sort_order` *(string, default: `desc`)*.
  * `page` *(int, default: `1`)*, `page_size` *(int, default: `10`)*.
* **Response (`200 OK`):** Paginated list of bookings with customer and service summaries.

### 5.2 Get Any Booking Details
Retrieves complete details and audit trail for any booking ID.

* **Endpoint:** `GET /api/v1/admin/bookings/{booking_id}`
* **Access:** `ADMIN`
* **Response (`200 OK`):** Same detailed payload as `GET /api/v1/bookings/{booking_id}`.

### 5.3 Update Booking Status
Transitions a booking through its lifecycle while enforcing valid state machine transitions inside a locked database transaction (`SELECT ... FOR UPDATE`).

* **Endpoint:** `PATCH /api/v1/admin/bookings/{booking_id}/status`
* **Access:** `ADMIN`
* **Allowed State Transitions:**
  * `PENDING` $\rightarrow$ `CONFIRMED` or `CANCELLED`
  * `CONFIRMED` $\rightarrow$ `IN_PROGRESS` or `CANCELLED`
  * `IN_PROGRESS` $\rightarrow$ `COMPLETED`
  * `COMPLETED` / `CANCELLED` $\rightarrow$ *No transitions permitted (`400 Bad Request`)*
* **Request Body:**
  ```json
  {
    "status": "CONFIRMED",
    "reason": "Confirmed slot and assigned technician."
  }
  ```
* **Response (`200 OK`):** Returns the updated booking object and appends an entry to `booking_status_history`.

### 5.4 List Users
Retrieves a paginated list of registered users for administrative oversight.

* **Endpoint:** `GET /api/v1/admin/users`
* **Access:** `ADMIN`
* **Query Parameters:**
  * `role` *(enum, optional)*: Filter by `CUSTOMER` or `ADMIN`.
  * `search` *(string, optional)*: Search by `full_name` or `email`.
  * `is_active` *(boolean, optional)*: Filter active/inactive accounts.
  * `page` *(int, default: `1`)*, `page_size` *(int, default: `10`)*.
* **Response (`200 OK`):**
  ```json
  {
    "items": [
      {
        "id": 1,
        "email": "jane.doe@example.com",
        "full_name": "Jane Doe",
        "phone": "+1-555-0199",
        "role": "CUSTOMER",
        "is_active": true,
        "created_at": "2026-12-02T07:30:00Z"
      }
    ],
    "total": 1,
    "page": 1,
    "page_size": 10,
    "total_pages": 1
  }
  ```

---

## 6. System & Realtime Endpoints *(Operational / Bonus)*

### 6.1 Health Check
Verifies API availability and database connectivity for Docker Compose and cloud deployment health probes.

* **Endpoint:** `GET /health`
* **Access:** Public
* **Response (`200 OK`):**
  ```json
  {
    "status": "healthy",
    "database": "connected"
  }
  ```

### 6.2 Live Booking Status Updates *(Optional Bonus)*
Pushes real-time JSON notifications to connected clients whenever a booking's status changes.

* **Endpoint:** `WS /api/v1/ws/bookings?token=<access_token>`
* **Access:** Authenticated (`CUSTOMER` receives updates for their own bookings; `ADMIN` receives updates for all bookings)
* **Sample Server Event:**
  ```json
  {
    "event": "BOOKING_STATUS_UPDATED",
    "booking_id": 101,
    "previous_status": "PENDING",
    "new_status": "CONFIRMED",
    "updated_at": "2026-12-02T09:15:00Z"
  }
  ```