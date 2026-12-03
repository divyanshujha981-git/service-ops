# Service Booking & Order Management System (`service-ops-app`)

A full-stack **Service Booking & Order Management System** built with **FastAPI**, **SQLAlchemy**, **Alembic**, **Pydantic**, and **PostgreSQL** on the backend (`backend/`), and **React**, **Vite**, **TypeScript**, and **Tailwind CSS** on the frontend (`service-ops/`).

Customers can browse and filter available services, schedule bookings, and manage their order history, while Administrators can manage the service catalog, oversee all customer bookings, and transition booking statuses through a validated lifecycle.

---

# ⚠️⚠️Notes⚠️⚠️
Always cold start the server: https://service-ops-backend.onrender.com/

---

# Demo Details 
- **For Client:** Username: `div@gmail.com`, Password: `password123`
- **For Admin:** Username: `admin@bookingsystem.com`, Password: `password123`

---

## Table of Contents

1. [Features](#1-features)
2. [Tech Stack](#2-tech-stack)
3. [Project Architecture](#3-project-architecture)
4. [Screenshots](#4-screenshots)
5. [Database Design & Schema](#5-database-design--schema)
6. [Getting Started (Local Setup)](#6-getting-started-local-setup)
7. [Environment Variables](#7-environment-variables)
8. [Running Tests](#8-running-tests)
9. [API Documentation](#9-api-documentation)
10. [Demo Credentials](#10-demo-credentials)
11. [Key Architectural & Technical Decisions](#11-key-architectural--technical-decisions)

---

## 1. Features

### Authentication & Role-Based Access Control (RBAC)
- Secure user registration and login with bcrypt password hashing.
- Stateless JWT Bearer authentication (`CUSTOMER` and `ADMIN` roles) with protected API endpoints and frontend route guards.
- Optional refresh token rotation and revocation support.

### Customer Capabilities (`client`)
- **Customer Dashboard:** Overview of recent bookings and quick actions.
- **Service Catalog:** Browse, search, sort, and filter active services, and inspect individual service details.
- **Booking Creation:** Schedule appointments with date/time validation, service availability checks, and custom booking notes.
- **Order Management:** View personal booking history, inspect detailed status timelines, and cancel eligible (`PENDING` or `CONFIRMED`) bookings.

### Administrator Capabilities (`admin`)
- **Admin Dashboard:** Overview of system metrics, active services, and booking statuses.
- **Service Management:** Create, update, deactivate/activate, or safely delete services.
- **Booking Oversight:** Filter all customer bookings by status, service, customer, or date range, and advance booking states (`PENDING` $\rightarrow$ `CONFIRMED` $\rightarrow$ `IN_PROGRESS` $\rightarrow$ `COMPLETED` / `CANCELLED`) under strict state-machine validation.
- **User Directory:** View and search registered users.

---

## 2. Tech Stack

### Backend (`backend/`)
- **Language:** Python 3.11+
- **Framework:** FastAPI (with interactive Swagger UI & ReDoc)
- **ORM & Migrations:** SQLAlchemy 2.0 & Alembic
- **Data Validation:** Pydantic v2
- **Database:** PostgreSQL 15+
- **Authentication:** JWT (`python-jose`) & `passlib[bcrypt]`
- **Testing:** Pytest & HTTPX

### Frontend (`service-ops/`)
- **Framework & Build Tool:** React 18 + Vite
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Routing & HTTP Client:** React Router & Fetch / Axios

---

## 3. Project Architecture

```text
service-ops-app/
├── backend/
│   ├── alembic/                  # Database migration scripts
│   ├── routers/                  # FastAPI route handlers (auth, services, bookings, admin, health)
│   ├── schemas/                  # Pydantic request/response schemas
│   │   ├── __init__.py
│   │   ├── admin.py
│   │   ├── auth.py
│   │   ├── booking.py
│   │   ├── service.py
│   │   └── user.py
│   ├── config.py                 # Environment settings loader
│   ├── constants.py              # App-wide constants, enums & transition rules
│   ├── database.py               # SQLAlchemy engine & session management
│   ├── exceptions.py             # Centralized exception handlers
│   ├── helpers.py                # Auth, validation, pagination & datetime helpers
│   ├── main.py                   # FastAPI application entrypoint
│   ├── alembic.ini
│   ├── requirements.txt
│   └── .env
├── service-ops/                  # React + Vite + Tailwind + TypeScript frontend
│   ├── public/
│   ├── src/
│   │   ├── admin/                # Admin portal pages & components
│   │   │   ├── addService/
│   │   │   │   └── AdminAddServicePage.tsx
│   │   │   ├── Authentication/
│   │   │   │   ├── LoginPage.tsx
│   │   │   │   └── RegisterPage.tsx
│   │   │   ├── bookingPage/
│   │   │   │   └── adminBookingPage.tsx
│   │   │   ├── components/
│   │   │   │   └── AdminLayout.tsx
│   │   │   ├── dashboard/
│   │   │   │   └── adminDashboard.tsx
│   │   │   ├── helper/
│   │   │   │   └── constants.ts
│   │   │   └── servicePage/
│   │   │       └── adminServicePage.tsx
│   │   ├── client/               # Customer portal pages & components
│   │   │   ├── Authentication/
│   │   │   │   ├── LoginPage.tsx
│   │   │   │   └── RegisterPage.tsx
│   │   │   ├── bookingPage/
│   │   │   │   └── clientBookingPage.tsx
│   │   │   ├── components/
│   │   │   │   └── ClientLayout.tsx
│   │   │   ├── dashboard/
│   │   │   │   └── clientDashboardPage.tsx
│   │   │   ├── helper/
│   │   │   │   ├── constants.ts
│   │   │   │   └── mehtod.ts
│   │   │   ├── newBooking/
│   │   │   │   └── clientNewBooking.tsx
│   │   │   ├── serviceDetails/
│   │   │   │   └── clientServiceDetails.tsx
│   │   │   └── servicePage/
│   │   │       └── clientServicePage.tsx
│   │   ├── assets/
│   │   ├── App.css
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── .env
├── docs/
│   ├── database_schema.md        # Detailed schema & ERD documentation
│   └── api_documentation.md      # Complete REST API reference
├── .env.example
└── README.md
```

---

## 4. Screenshots

### Authentication
| Login Page | Registration Page |
| :---: | :---: |
| <img width="1530" height="722" alt="Login Page" src="https://github.com/user-attachments/assets/dcc9f8d2-4b51-4148-8b04-6aa6ecb2e61b" /> | <img width="1533" height="725" alt="Registration Page" src="https://github.com/user-attachments/assets/a33b02d8-8774-4086-b95b-19891bfe9935" /> |

### Customer Portal
| Customer Dashboard | Service Listing & Filters |
| :---: | :---: |
| <img width="1533" height="723" alt="Customer Dashboard" src="https://github.com/user-attachments/assets/35546b6b-f5c4-4368-a527-38edecfe195d" /> | <img width="1535" height="727" alt="Service Listing" src="https://github.com/user-attachments/assets/4178ae5c-7c3c-43f7-889f-51f215658d9d" /> |

| Service Details & Booking Creation | My Bookings & Cancellation |
| :---: | :---: |
| <img width="1535" height="732" alt="Service Details" src="https://github.com/user-attachments/assets/1cc827a4-5f6d-4a28-b197-4f6664e84066" /> <img width="1535" height="726" alt="Booking Creation" src="https://github.com/user-attachments/assets/2bad1603-078b-48b4-b807-a9492cb78319" /> | <img width="1532" height="727" alt="My Bookings" src="https://github.com/user-attachments/assets/4061fcd1-8375-4b90-b2b6-2aa0bb7415ce" /> |

### Administrator Portal
| Admin Dashboard | Admin Service Management |
| :---: | :---: |
| <img width="1535" height="732" alt="Admin Dashboard" src="https://github.com/user-attachments/assets/5fdb39ab-7990-47a6-832d-722b0cc4a1b0" /> | <img width="1535" height="725" alt="Admin Service Management" src="https://github.com/user-attachments/assets/3a5d5dc9-6057-4726-98dd-96655b543117" /> |

| Admin Booking Management & Status Transitions | Swagger API Documentation (`/docs`) |
| :---: | :---: |
| <img width="1535" height="730" alt="Admin Booking Management" src="https://github.com/user-attachments/assets/f837415f-1694-4ee6-9715-0da495f57fae" /> | <img width="1535" height="722" alt="Swagger API Docs" src="https://github.com/user-attachments/assets/c64f76fe-704c-4757-93a5-3f4889b980a9" /> |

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

- Full table specifications, constraints, indexes, and ER diagram are documented in [`docs/database_schema.md`](docs/database_schema.md).

---

## 6. Getting Started (Local Setup)

### Prerequisites
- **Python** 3.11+
- **Node.js** 18+ and **npm**
- **PostgreSQL** 15+ running locally

### 6.1 Clone Repository

```bash
git clone <your-repository-url>
cd service-ops-app
```

### 6.2 Backend Setup (`backend/`)

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
source venv/bin/activate        # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
cp ../.env.example .env

# Apply Alembic database migrations
alembic upgrade head

# Start the FastAPI development server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Update `backend/.env` with your local PostgreSQL credentials and `JWT_SECRET_KEY`. The backend API will run at `http://localhost:8000` and Swagger UI at `http://localhost:8000/docs`.

### 6.3 Frontend Setup (`service-ops/`)

Open a new terminal window from `service-ops-app/`:

```bash
cd service-ops

# Install dependencies
npm install

# Configure frontend environment variable
echo "VITE_BACKEND_HOST=http://localhost:8000/" > .env

# Start the Vite development server
npm run dev
```

The frontend application will be available at `http://localhost:5173`.

---

## 7. Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Example |
| :--- | :--- | :--- |
| `DATABASE_URL` | SQLAlchemy PostgreSQL connection URI | `postgresql+psycopg://postgres:postgres@localhost:5432/service_booking_db` |
| `JWT_SECRET_KEY` | Secret key used to sign JWT access/refresh tokens | `your_64_char_hex_secret` |
| `JWT_ALGORITHM` | JWT signing algorithm | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Access token lifetime in minutes | `30` |
| `REFRESH_TOKEN_EXPIRE_DAYS` | Refresh token lifetime in days | `7` |
| `CORS_ORIGINS` | Allowed frontend origins for CORS | `["http://localhost:5173","http://localhost:3000"]` |

### Frontend (`service-ops/.env`)

| Variable | Description | Example |
| :--- | :--- | :--- |
| `VITE_BACKEND_HOST` | Backend host URL resolved dynamically across dev/prod environments | `http://localhost:8000/` |

---

## 8. Running Tests

Run the automated Pytest suite from the `backend/` directory:

```bash
cd backend
pytest -v
```

The test suite covers:
- User registration, login, password hashing, and RBAC permission boundaries.
- Service creation, filtering, pagination, and deactivation.
- Booking creation, ownership enforcement, cancellation rules, and valid/invalid status transitions.

---

## 9. API Documentation

- **Live Deployed Swagger UI:** `https://service-ops-backend.onrender.com/docs`
- **Local Swagger UI:** `http://localhost:8000/docs`
- **Local ReDoc:** `http://localhost:8000/redoc`
- **Markdown Reference:** [`docs/api_documentation.md`](docs/api_documentation.md)

---

## 10. Demo Credentials

Use the following accounts to test both roles immediately:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@bookingsystem.com` | `password123` |
| **Customer** | `div@gmail.com` | `password123` |

---

## 11. Key Architectural & Technical Decisions

1. **Booking Status State Machine & Row-Level Locking:**
   Status transitions are strictly validated against an explicit transition map (`ALLOWED_BOOKING_STATUS_TRANSITIONS`). Updates execute inside database transactions using `SELECT ... FOR UPDATE` row locking to prevent race conditions or invalid transitions under concurrent requests.
2. **Historical Price Snapshotting & Soft Deactivation:**
   `bookings.total_price` snapshots `services.price` at booking time, and `bookings.service_id` uses `ON DELETE RESTRICT`. Administrators deactivate services (`is_active = false`) rather than hard-deleting them, preserving historical order integrity.
3. **Separation of Concerns (Models vs. Schemas vs. Routers):**
   SQLAlchemy models define persistence, Pydantic schemas (`schemas/`) isolate input/output contracts (preventing sensitive fields like `hashed_password` from leaking), and FastAPI routers (`routers/`) stay focused on HTTP handling and dependency-injected RBAC checks.
4. **Environment-Aware Frontend URL Resolution:**
   The `service-ops` frontend resolves relative paths and local development URLs against `VITE_BACKEND_HOST`, allowing seamless switching between local development and the deployed Render backend without code changes.