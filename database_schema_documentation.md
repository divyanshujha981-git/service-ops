# Database Schema & Entity-Relationship Documentation
**Project:** Service Booking & Order Management System  
**Database Engine:** PostgreSQL 15+  
**ORM & Migrations:** SQLAlchemy 2.0 + Alembic  

---

## 1. Overview & Architecture

The relational database schema is designed around three core domain entities (`users`, `services`, `bookings`) and two supporting operational tables (`refresh_tokens`, `booking_status_history`). 

### Core Design Principles
* **Strict Domain Integrity:** Bounded fields (roles, booking lifecycle states, service categories) are enforced at the database level using native PostgreSQL `ENUM` types alongside `CHECK` constraints.
* **Historical Accuracy:** Bookings store a snapshot of `total_price` at the moment of order creation so subsequent price edits on a `service` do not retroactively alter past financial records.
* **Referential Safety:** Services with existing booking histories use `ON DELETE RESTRICT` to prevent accidental loss of customer order records; administrators deactivate services via `is_active = FALSE` rather than hard-deleting them.
* **Automated Auditing:** All mutable tables maintain timezone-aware `created_at` and `updated_at` timestamps (`TIMESTAMPTZ`), updated automatically via a PostgreSQL `BEFORE UPDATE` trigger (`set_updated_at()`).

---

## 2. Entity-Relationship Diagram (ERD)

```text
+-----------------------------------+
|               users               |
+-----------------------------------+
| PK  id (SERIAL)                   |
| UQ  email (VARCHAR)               |
|     full_name (VARCHAR)           |
|     phone (VARCHAR, NULL)         |
|     hashed_password (VARCHAR)     |
|     role (user_role_enum)         |
|     is_active (BOOLEAN)           |
|     created_at (TIMESTAMPTZ)      |
|     updated_at (TIMESTAMPTZ)      |
+-----------------------------------+
   | 1             | 1            | 1
   |               |              |
   | creates       | places       | owns
   | (0..N)        | (0..N)       | (0..N)
   v               v              v
+---------------+ +-----------------------------------+ +-----------------------+
|   services    | |             bookings              | |    refresh_tokens     |
+---------------+ +-----------------------------------+ +-----------------------+
| PK id         | | PK id                             | | PK id                 |
| FK created_by | | FK customer_id -> users.id        | | FK user_id -> users.id|
|    title      | | FK service_id  -> services.id     | | UQ token_hash         |
|    description| |    scheduled_at (TIMESTAMPTZ)     | |    is_revoked         |
|    category   | |    notes (TEXT, NULL)             | |    expires_at         |
|    price      | |    cancellation_reason (NULL)     | |    created_at         |
|    duration_m | |    total_price (NUMERIC)          | +-----------------------+
|    is_active  | |    status (booking_status_enum)   |
|    created_at | |    created_at (TIMESTAMPTZ)       |
|    updated_at | |    updated_at (TIMESTAMPTZ)       |
+---------------+ +-----------------------------------+
   | 1               | 1
   |                 |
   +-----------------+
     booked in (0..N) | tracks transitions (0..N)
                     v
                  +-----------------------------------+
                  |      booking_status_history       |
                  +-----------------------------------+
                  | PK id                             |
                  | FK booking_id -> bookings.id      |
                  | FK changed_by_id -> users.id      |
                  |    previous_status (ENUM, NULL)   |
                  |    new_status (ENUM)              |
                  |    reason (VARCHAR, NULL)         |
                  |    created_at (TIMESTAMPTZ)       |
                  +-----------------------------------+
```

### Summary of Relationships
1. **`users` $\rightarrow$ `services` (One-to-Many):** An `ADMIN` user can create multiple services (`services.created_by_id`).
2. **`users` $\rightarrow$ `bookings` (One-to-Many):** A `CUSTOMER` user can place multiple bookings (`bookings.customer_id`).
3. **`services` $\rightarrow$ `bookings` (One-to-Many):** A single service can be booked many times across different dates/times (`bookings.service_id`).
4. **`bookings` $\rightarrow$ `booking_status_history` (One-to-Many):** Each booking has a chronological audit trail of status transitions.
5. **`users` $\rightarrow$ `refresh_tokens` (One-to-Many):** Each user can hold multiple active or revoked refresh tokens across devices/sessions.

---

## 3. Custom PostgreSQL `ENUM` Types

| Enum Name | Allowed Values | Purpose |
| :--- | :--- | :--- |
| `user_role_enum` | `'CUSTOMER'`, `'ADMIN'` | Controls Role-Based Access Control (RBAC) permissions across API routes. |
| `booking_status_enum` | `'PENDING'`, `'CONFIRMED'`, `'IN_PROGRESS'`, `'COMPLETED'`, `'CANCELLED'` | Enforces valid lifecycle stages for a customer booking. |
| `service_category_enum` | `'MAINTENANCE'`, `'CONSULTATION'`, `'REPAIR'`, `'INSTALLATION'`, `'OTHER'` | Categorizes catalog offerings for customer filtering and search. |

---

## 4. Table Specifications

### 4.1 `users` (Required)
Stores authentication credentials, profile information, and RBAC roles for both customers and administrators.

| Column | Data Type | Constraints | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `SERIAL` | `PRIMARY KEY` | Auto-increment | Unique user identifier. |
| `email` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | — | Login identifier; must be unique across all accounts. |
| `full_name` | `VARCHAR(150)` | `NOT NULL`, `CHECK (length(trim(full_name)) > 0)` | — | User's display name (cannot be blank/whitespace). |
| `phone` | `VARCHAR(30)` | `NULL` | `NULL` | Optional contact phone number. |
| `hashed_password` | `VARCHAR(255)` | `NOT NULL` | — | Bcrypt/Argon2 password hash (plain text is never stored). |
| `role` | `user_role_enum` | `NOT NULL` | `'CUSTOMER'` | Authorization role (`CUSTOMER` or `ADMIN`). |
| `is_active` | `BOOLEAN` | `NOT NULL` | `TRUE` | Soft-disable flag for suspending accounts without data loss. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | UTC timestamp when the account was registered. |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | UTC timestamp auto-updated on any row modification. |

* **Indexes:** `uq_users_email` (Unique B-Tree), `ix_users_role` (B-Tree).

---

### 4.2 `services` (Required)
Represents the catalog of bookable services managed by administrators and browsed by customers.

| Column | Data Type | Constraints | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `SERIAL` | `PRIMARY KEY` | Auto-increment | Unique service identifier. |
| `title` | `VARCHAR(150)` | `NOT NULL` | — | Short service name displayed in listings. |
| `description` | `TEXT` | `NOT NULL` | — | Detailed breakdown of what the service includes. |
| `category` | `service_category_enum` | `NOT NULL` | `'OTHER'` | Service classification used for catalog filtering. |
| `price` | `NUMERIC(10, 2)` | `NOT NULL`, `CHECK (price >= 0)` | — | Exact base price (fixed-point decimal to prevent float rounding errors). |
| `duration_minutes` | `INTEGER` | `NOT NULL`, `CHECK (duration_minutes > 0)` | `60` | Estimated service duration in minutes. |
| `is_active` | `BOOLEAN` | `NOT NULL` | `TRUE` | Controls visibility and bookability for customers. |
| `created_by_id` | `INTEGER` | `NOT NULL`, `FK -> users(id) ON DELETE CASCADE` | — | ID of the administrator who created the service. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | UTC timestamp when the service was created. |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | UTC timestamp auto-updated on modification. |

* **Indexes:** `ix_services_title`, `ix_services_category`, `ix_services_is_active`, `ix_services_created_by_id`, and composite index `ix_services_active_category (is_active, category)` to optimize customer catalog queries.

---

### 4.3 `bookings` (Required)
Stores customer orders/appointments linking a customer to a specific service at a requested date and time.

| Column | Data Type | Constraints | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `SERIAL` | `PRIMARY KEY` | Auto-increment | Unique booking/order identifier. |
| `customer_id` | `INTEGER` | `NOT NULL`, `FK -> users(id) ON DELETE CASCADE` | — | Customer who placed the booking. |
| `service_id` | `INTEGER` | `NOT NULL`, `FK -> services(id) ON DELETE RESTRICT` | — | Booked service (deletion blocked if bookings exist). |
| `scheduled_at` | `TIMESTAMPTZ` | `NOT NULL` | — | Customer-selected appointment date and time. |
| `notes` | `TEXT` | `NULL` | `NULL` | Optional special instructions provided by the customer. |
| `cancellation_reason` | `VARCHAR(500)` | `NULL` | `NULL` | Optional reason recorded when a booking moves to `CANCELLED`. |
| `total_price` | `NUMERIC(10, 2)` | `NOT NULL`, `CHECK (total_price >= 0)` | — | Price snapshot copied from `services.price` at booking time. |
| `status` | `booking_status_enum` | `NOT NULL` | `'PENDING'` | Current lifecycle state of the booking. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | UTC timestamp when the booking was submitted. |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | UTC timestamp auto-updated on status or detail changes. |

* **Indexes:** Single-column indexes on `customer_id`, `service_id`, `scheduled_at`, `status`; plus composite indexes `ix_bookings_customer_status (customer_id, status)`, `ix_bookings_service_scheduled_at (service_id, scheduled_at)`, and `ix_bookings_status_scheduled_at (status, scheduled_at)` for admin filtering and slot-conflict lookups.

---

### 4.4 `refresh_tokens` (Optional — Bonus Feature)
Supports JWT refresh token rotation and explicit server-side revocation on user logout or security events.

| Column | Data Type | Constraints | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `SERIAL` | `PRIMARY KEY` | Auto-increment | Unique token record identifier. |
| `user_id` | `INTEGER` | `NOT NULL`, `FK -> users(id) ON DELETE CASCADE` | — | Owner of the refresh token. |
| `token_hash` | `VARCHAR(128)` | `NOT NULL`, `UNIQUE` | — | SHA-256 hash of the refresh token (raw token is never persisted). |
| `is_revoked` | `BOOLEAN` | `NOT NULL` | `FALSE` | Set to `TRUE` upon logout or token rotation. |
| `expires_at` | `TIMESTAMPTZ` | `NOT NULL` | — | Expiration timestamp after which the token is rejected. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | UTC timestamp when the token was issued. |

* **Indexes:** `uq_refresh_tokens_token_hash`, `ix_refresh_tokens_user_id`, `ix_refresh_tokens_user_revoked (user_id, is_revoked)`.

---

### 4.5 `booking_status_history` (Optional — Audit Trail)
Provides an immutable log of every state transition on a booking, recording who triggered the change and why.

| Column | Data Type | Constraints | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `SERIAL` | `PRIMARY KEY` | Auto-increment | Unique audit log entry ID. |
| `booking_id` | `INTEGER` | `NOT NULL`, `FK -> bookings(id) ON DELETE CASCADE` | — | Reference to the modified booking. |
| `changed_by_id` | `INTEGER` | `NULL`, `FK -> users(id) ON DELETE SET NULL` | — | User (Customer or Admin) who performed the transition. |
| `previous_status` | `booking_status_enum` | `NULL` | `NULL` | Status prior to the change (`NULL` on initial booking creation). |
| `new_status` | `booking_status_enum` | `NOT NULL` | — | Status applied after the transition. |
| `reason` | `VARCHAR(500)` | `NULL` | `NULL` | Optional context or note explaining the transition. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | UTC timestamp when the transition occurred. |

* **Indexes:** `ix_booking_status_history_booking_id`.

---

## 5. Application-Level Business Rules & State Machine

While PostgreSQL guarantees valid `booking_status_enum` values, the FastAPI service layer enforces the **Booking Status State Machine** inside database transactions:

```text
  [Create] ---> PENDING ---------> CONFIRMED ---------> IN_PROGRESS ---------> COMPLETED
                   |                   |
                   +---> CANCELLED <---+
```

| Current Status | Allowed Next Statuses | Permitted Role(s) |
| :--- | :--- | :--- |
| `PENDING` | `CONFIRMED` | `ADMIN` |
| `PENDING` | `CANCELLED` | `CUSTOMER` (owner), `ADMIN` |
| `CONFIRMED` | `IN_PROGRESS` | `ADMIN` |
| `CONFIRMED` | `CANCELLED` | `CUSTOMER` (owner, if eligible), `ADMIN` |
| `IN_PROGRESS` | `COMPLETED` | `ADMIN` |
| `COMPLETED` | *None (Terminal)* | — |
| `CANCELLED` | *None (Terminal)* | — |

### Concurrency & Locking Strategy
To prevent race conditions when two requests attempt to modify the same booking simultaneously or double-book an exclusive time slot:
* Status updates execute within an explicit SQLAlchemy transaction using row-level locking (`SELECT ... FOR UPDATE` via `.with_for_update()`), ensuring the current status is re-verified before committing the transition.

---

## 6. Database Trigger & Migration Notes

* **Timestamp Trigger (`set_updated_at`):** Attached as a `BEFORE UPDATE` row-level trigger on `users`, `services`, and `bookings`. Every `UPDATE` statement automatically refreshes `updated_at = CURRENT_TIMESTAMP`, guaranteeing accurate modification timestamps even if rows are updated outside the ORM.
* **Schema Management with Alembic:** In production/development workflows, schema changes are managed via versioned Alembic migrations (`alembic revision --autogenerate -m "..."` and `alembic upgrade head`) rather than running raw DDL manually against an existing database.