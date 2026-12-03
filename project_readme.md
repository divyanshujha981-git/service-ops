# Service Booking & Order Management System

A full-stack **Service Booking & Order Management System** built with **FastAPI**, **SQLAlchemy**, **Alembic**, **Pydantic**, and **PostgreSQL** on the backend, and **React**, **Vite**, **TypeScript**, and **Tailwind CSS** on the frontend.

Customers can browse and filter available services, schedule bookings, and manage their order history, while Administrators can manage the service catalog, oversee all customer bookings, and transition booking statuses through a validated lifecycle.

---

## Table of Contents

1. [Features](#1-features)
2. [Tech Stack](#2-tech-stack)
3. [Project Architecture](#3-project-architecture)
4. [Screenshots](#4-screenshots)
5. [Database Design & Schema](#5-database-design--schema)
6. [Getting Started (Local Setup)](#6-getting-started-local-setup)
7. [Running with Docker & Docker Compose](#7-running-with-docker--docker-compose)
8. [Environment Variables](#8-environment-variables)
9. [Running Tests](#9-running-tests)
10. [API Documentation](#10-api-documentation)
11. [Demo Credentials](#11-demo-credentials)
12. [Key Architectural & Technical Decisions](#12-key-architectural--technical-decisions)

---

## 1. Features

### Authentication & Role-Based Access Control (RBAC)
* Secure user registration and login with bcrypt password hashing.
* Stateless JWT Bearer authentication (`CUSTOMER` and `ADMIN` roles) with protected API endpoints and frontend route guards.
* Optional refresh token rotation and revocation support.

### Customer Capabilities
* **Service Catalog:** Browse, search, sort, and filter active services by category and price range.
* **Booking Creation:** Schedule appointments with date/time validation, service availability checks, and custom booking notes.
* **Order Management:** View personal booking history, inspect detailed status timelines, and cancel eligible (`PENDING` or `CONFIRMED`) bookings.

### Administrator Capabilities
* **Admin Dashboard:** Overview of system metrics, active services, and booking statuses.
* **Service Management:** Create, update, deactivate/activate, or safely delete services.
* **Booking Oversight:** Filter all customer bookings by status, service, customer, or date range, and advance booking states (`PENDING` $\rightarrow$ `CONFIRMED` $\rightarrow$ `IN_PROGRESS` $\rightarrow$ `COMPLETED` / `CANCELLED`) under strict state-machine validation.
* **User Directory:** View and search registered users.

---

## 2. Tech Stack

### Backend
* **Language:** Python 3.11+
* **Framework:** FastAPI (with interactive Swagger UI & ReDoc)
* **ORM & Migrations:** SQLAlchemy 2.0 & Alembic
* **Data Validation:** Pydantic v2
* **Database:** PostgreSQL 15+
* **Authentication:** JWT (`python-jose`) & `passlib[bcrypt]`
* **Testing:** Pytest & HTTPX

### Frontend
* **Framework & Build Tool:** React 18 + Vite
* **Language:** TypeScript
* **Styling:** Tailwind CSS
* **Routing & HTTP Client:** React Router & Axios / Fetch API

### DevOps & Tooling
* **Containerization:** Docker & Docker Compose
* **Optional Caching:** Redis

---

## 3. Project Architecture

```text
service-booking-system/
├── backend/
│   ├── alembic/                  # Database migration scripts
│   ├── app/
│   │   ├── api/
│   │   │   └── v1/
│   │   │       ├── auth.py       # Registration, login, profile endpoints
│   │   │       ├── services.py   # Service CRUD & catalog search endpoints
│   │   │       ├── bookings.py   # Customer booking creation, listing, cancellation
│   │   │       └── admin.py      # Admin booking management & user listing
│   │   ├── core/
│   │   │   ├── config.py         # Pydantic BaseSettings environment loader
│   │   │   ├── security.py       # JWT & password hashing utilities
│   │   │   └── exceptions.py     # Centralized exception handlers
│   │   ├── models/               # SQLAlchemy ORM models & PostgreSQL enums
│   │   ├── schemas/              # Pydantic request/response schemas
│   │   ├── services/             # Business logic & state-machine enforcement
│   │   ├── constants.py          # App-wide constants, enums & transition rules
│   │   ├── helpers.py            # Validation, pagination & datetime helpers
│   │   └── main.py               # FastAPI application entrypoint
│   ├── tests/                    # Pytest unit & integration test suite
│   ├── alembic.ini
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/                  # Typed API client & Axios interceptors
│   │   ├── components/           # Reusable UI, layout, form & modal components
│   │   ├── context/              # Auth state & role-based route protection
│   │   ├── pages/
│   │   │   ├── auth/             # Login & Registration pages
│   │   │   ├── customer/         # Dashboard, Services, Service Details, Create Booking, My Bookings
│   │   │   └── admin/            # Admin Dashboard, Manage Services, Manage Bookings
│   │   ├── types/                # TypeScript interfaces matching API schemas
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── Dockerfile
├── docs/
│   ├── database_schema.md        # Detailed schema & ERD documentation
│   ├── api_documentation.md      # Complete REST API reference
│   └── screenshots/              # Application UI screenshots
├── .env.example
├── docker-compose.yml
└── README.md
```

---

## 4. Screenshots

> **Note:** Replace the placeholder paths below with your actual captured screenshots stored inside `docs/screenshots/`.

### Authentication
| Login Page | Registration Page |
| :---: | :---: |
| ![alt text](<Screenshot 2026-12-03 111111.png>) | ![alt text](<Screenshot 2026-12-03 111120.png>) |

### Customer Portal
| Customer Dashboard | Service Listing & Filters |
| :---: | :---: |
| ![alt text](<Screenshot 2026-12-03 111141.png>) | ![alt text](<Screenshot 2026-12-03 111147.png>) |

| Service Details & Booking Creation | My Bookings & Cancellation |
| :---: | :---: |
| ![alt text](<Screenshot 2026-12-03 111205.png>) & ![alt text](<Screenshot 2026-12-03 111211.png>) | ![alt text](<Screenshot 2026-12-03 111154.png>) |


### Administrator Portal
| Admin Dashboard | Admin Service Management |
| :---: | :---: |
| ![alt text](<Screenshot 2026-12-03 111930.png>) | ![alt text](<Screenshot 2026-12-03 111936.png>) |

| Admin Booking Management & Status Transitions | Swagger API Documentation (`/docs`) |
| :---: | :---: |
| ![alt text](<Screenshot 2026-12-03 111941.png>) | ![alt text](image.png) |

---

## 5. Database Design & Schema

The PostgreSQL schema consists of three core tables (`users`, `services`, `bookings`) and two supporting operational tables (`refresh_tokens`, `booking_status_history`), enforcing bounded values through native PostgreSQL `ENUM` types (`user_role_enum`, `booking_status_enum`, `service_category_enum`).

```text
users (1) ──────< creates (0..N) ────── services
  │                                        │
  │ places (0..N)                          │ booked in (0..N)
  ▼                                        ▼
bookings (1) ───< tracks (0..N) ─── booking_status_history
```

* Full table specifications, constraints, indexes, and ER diagram are documented in [`docs/database_schema.md`](docs/database_schema.md).

---

## 6. Getting Started (Local Setup)

### Prerequisites
* **Python** 3.11+
* **Node.js** 18+ and **npm** (or `pnpm`/`yarn`)
* **PostgreSQL** 15+ running locally

### 6.1 Clone & Configure Environment

```bash
git clone <your-repository-url>
cd service-booking-system
cp .env.example .env
```

Update `.env` with your local PostgreSQL credentials and a strong `JWT_SECRET_KEY`.

### 6.2 Backend Setup (FastAPI)

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
source venv/bin/activate        # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Apply Alembic database migrations
alembic upgrade head

# Start the FastAPI development server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The backend API will be running at `http://localhost:8000` and Swagger UI at `http://localhost:8000/docs`.

### 6.3 Frontend Setup (React + Vite + Tailwind + TypeScript)

Open a new terminal window:

```bash
cd frontend

# Install dependencies
npm install

# Configure frontend environment variable (if using VITE_API_BASE_URL)
echo "VITE_API_BASE_URL=http://localhost:8000/api/v1" > .env

# Start the Vite development server
npm run dev
```

The frontend application will be available at `http://localhost:5173`.

---

## 7. Running with Docker & Docker Compose

To spin up **PostgreSQL**, **FastAPI Backend**, and **React Frontend** together with a single command:

```bash
cp .env.example .env
docker-compose up --build
```

* **Frontend (React + Vite):** `http://localhost:3000` (or `http://localhost:5173` depending on compose port mapping)
* **Backend API:** `http://localhost:8000`
* **Swagger Docs:** `http://localhost:8000/docs`

To stop and remove containers:

```bash
docker-compose down
```

---

## 8. Environment Variables

Refer to `.env.example` for all supported configuration variables:

| Variable | Description | Example |
| :--- | :--- | :--- |
| `DATABASE_URL` | SQLAlchemy PostgreSQL connection URI | `postgresql+psycopg://postgres:postgres@localhost:5432/service_booking_db` |
| `JWT_SECRET_KEY` | Secret key used to sign JWT access/refresh tokens | `your_64_char_hex_secret` |
| `JWT_ALGORITHM` | JWT signing algorithm | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Access token lifetime in minutes | `30` |
| `REFRESH_TOKEN_EXPIRE_DAYS` | Refresh token lifetime in days | `7` |
| `CORS_ORIGINS` | Allowed frontend origins for CORS | `["http://localhost:5173","http://localhost:3000"]` |
| `VITE_API_BASE_URL` | Backend API base URL consumed by Vite frontend | `http://localhost:8000/api/v1` |

---

## 9. Running Tests

Run the automated Pytest suite from the `backend/` directory:

```bash
cd backend
pytest -v
```

The test suite covers:
* User registration, login, password hashing, and RBAC permission boundaries.
* Service creation, filtering, pagination, and deactivation.
* Booking creation, ownership enforcement, cancellation rules, and valid/invalid status transitions.

---

## 10. API Documentation

* **Interactive Swagger UI:** `http://localhost:8000/docs`
* **Interactive ReDoc:** `http://localhost:8000/redoc`
* **Markdown Reference:** [`docs/api_documentation.md`](docs/api_documentation.md)

---

## 11. Demo Credentials

Use the following seeded accounts to test both roles immediately:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@example.com` | `Admin@12345` |
| **Customer** | `customer@example.com` | `Customer@12345` |

---

## 12. Key Architectural & Technical Decisions

1. **Booking Status State Machine & Row-Level Locking:**
   Status transitions are strictly validated against an explicit transition map (`ALLOWED_BOOKING_STATUS_TRANSITIONS`). Updates execute inside database transactions using `SELECT ... FOR UPDATE` row locking to prevent race conditions or invalid transitions under concurrent requests.
2. **Historical Price Snapshotting & Soft Deactivation:**
   `bookings.total_price` snapshots `services.price` at booking time, and `bookings.service_id` uses `ON DELETE RESTRICT`. Administrators deactivate services (`is_active = false`) rather than hard-deleting them, preserving historical order integrity.
3. **Separation of Concerns (Models vs. Schemas vs. Services):**
   SQLAlchemy models define persistence, Pydantic schemas isolate input/output contracts (preventing sensitive fields like `hashed_password` from leaking), and service modules encapsulate domain rules cleanly away from HTTP route handlers.
4. **Type-Safe End-to-End Contract:**
   Strict TypeScript interfaces on the React + Vite frontend mirror the Pydantic response schemas, paired with centralized Axios error interceptors and consistent loading/empty/error UI states.