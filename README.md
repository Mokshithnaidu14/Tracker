# Sweety — Blood Glucose Tracker

Sweety is a full-stack blood glucose tracking web application built with **React**, **Express**, **PostgreSQL**, and **JWT** authentication. Users can log up to four daily readings by time slot, view colour-coded glucose ranges (Low, Medium, High), browse paginated history, and review daily, month-to-date, and previous-month reports in light or dark mode.

---

## Live Demo

- **Frontend (GitHub Pages):** https://mokshithnaidu14.github.io/Tracker/
- **Backend API (Render):** https://sweety-api-qg7e.onrender.com (Health check: `GET /api/health`)
- **Database:** Neon Serverless PostgreSQL (AWS Singapore)

### Demo Account

You can sign in immediately with the pre-seeded demo account (127 readings across Dec 2026 – Jan 2027):

- **Email:** `demo@sweety.app`
- **Password:** `Demo@123`

> **Cold-start note:** The Express API is hosted on Render's free tier, which sleeps after 15 minutes of inactivity. The first sign-in or API request after an idle period may take **~50 seconds** while the backend wakes up; subsequent requests are fast.

### Deployment Overview

1. **Database (Neon):** Create a PostgreSQL project, apply `server/schema.sql`, and optionally run `cd server && npm run seed:demo`.
2. **Backend (Render Web Service):** Connect this repository with Root Directory `server`, Build Command `npm install`, Start Command `npm start`, Health Check Path `/api/health`, and environment variables:
   - `DATABASE_URL` — pooled PostgreSQL connection string
   - `JWT_SECRET` — random secret for signing JWT tokens
   - `CORS_ORIGIN` — allowed frontend origins (e.g. `https://mokshithnaidu14.github.io,http://localhost:3000`)
   - `NODE_ENV` — `production`
3. **Frontend (GitHub Pages):** Build with the live API URL and publish the `build/` folder to the `gh-pages` branch:
   ```bash
   REACT_APP_API_URL=https://sweety-api-qg7e.onrender.com npm run build
   npm run deploy
   ```

---

## Features

- **JWT Authentication:** Register and sign in with bcrypt-hashed passwords; each user only sees and manages their own readings.
- **Readings CRUD (4 Daily Slots):** Add, edit, and delete readings for *Morning (fasting)*, *After breakfast*, *After lunch*, and *After dinner*, with one reading per slot per day and values validated between 40 and 600 mg/dL.
- **Server-Side Pagination:** Browse reading history page by page (`GET /api/readings?page=1&limit=10`) while summary cards reflect all saved readings.
- **Glucose Range Categorisation:** Readings, summary numbers, and chart bars are colour-coded into **Low** (<70 mg/dL, amber), **Medium** (70–180 mg/dL, green), and **High** (>180 mg/dL, red) with a visible legend on both Readings and Reports pages.
- **Reports & Bar Chart:** Daily, Month-to-date, and Monthly (previous month) highest, lowest, average, and count summaries, plus a daily CSS bar chart with 70 and 180 mg/dL reference bands.
- **Light & Dark Themes:** Persistent theme toggle stored in `localStorage` (`sweety-theme`).
- **Docker Support:** Multi-stage `Dockerfile` and `docker-compose.yml` for one-command containerised startup.

## Tech Stack

- **Frontend:** React 19 (Create React App), React Router v7, CSS custom properties, Jest + React Testing Library
- **Backend:** Node.js, Express 5, `pg` (PostgreSQL), `bcrypt`, `jsonwebtoken`, `cors`, `dotenv`
- **Database:** PostgreSQL 16+
- **Containers:** Docker & Docker Compose

---

## Architecture

![Sweety Architecture Diagram](docs/architecture.png)

### System & Component Flow

```mermaid
flowchart LR
    subgraph Client["Browser — React SPA"]
        direction TB
        LP["LandingPage (/)"]
        AP["LoginPage (/login)<br/>SignupPage (/signup)"]
        RP["ReadingsPage (/readings)<br/>Pagination · RangeLegend"]
        REP["ReportsPage (/reports)<br/>DayChart · RangeLegend"]
        ST["theme.js · glucoseRange.js<br/>localStorage JWT token"]
    end

    subgraph API["Express 5 Server (:5000)"]
        direction TB
        SPA["Static SPA Server<br/>serves React build/"]
        AU["POST /api/auth/register<br/>POST /api/auth/login<br/>(bcrypt + JWT 1d)"]
        MW["requireAuth Middleware<br/>Bearer JWT → req.userId"]
        RR["/api/readings<br/>GET (?page&limit) · POST<br/>PUT /:id · DELETE /:id"]
        REPR["/api/reports?date=<br/>Daily · Month-to-date · Monthly"]
        PG["pg.Pool (server/db.js)<br/>DATE → YYYY-MM-DD"]
    end

    subgraph DB["PostgreSQL 16+"]
        direction TB
        TU[("users<br/>id, name, email,<br/>password_hash, created_at")]
        TR[("readings<br/>id, user_id (FK), reading_date,<br/>slot (4 slots), value (40–600)")]
    end

    subgraph Docker["Optional Docker Compose"]
        DC["app (:5000) → db (postgres:16, :5433)"]
    end

    LP --> AP
    AP -->|"POST /api/auth/*"| AU
    RP -->|"HTTP + Bearer JWT"| MW
    REP -->|"HTTP + Bearer JWT"| MW
    Client -.->|"GET / (prod build)"| SPA
    MW --> RR
    MW --> REPR
    AU --> PG
    RR --> PG
    REPR --> PG
    PG --> TU
    PG --> TR
    Docker -.->|"docker compose up -d --build"| API
```

### Login & Add Reading Sequence

```mermaid
sequenceDiagram
    actor User
    participant UI as React SPA
    participant API as Express Server
    participant DB as PostgreSQL

    rect rgb(245, 240, 255)
    note over User,DB: 1. Login Flow
    User->>UI: Enter email & password on /login
    UI->>API: POST /api/auth/login { email, password }
    API->>DB: SELECT id, email, password_hash FROM users WHERE email = $1
    DB-->>API: User row
    API->>API: bcrypt.compare(password, password_hash)
    API-->>UI: 200 OK { token (JWT, 1d), email }
    UI->>UI: Save token in localStorage & navigate to /readings
    end

    rect rgb(238, 250, 244)
    note over User,DB: 2. Add Reading Flow
    User->>UI: Pick date, slot & glucose value (mg/dL)
    UI->>UI: Client validation (40–600, not future,<br/>1 per slot/day, max 4/day)
    UI->>API: POST /api/readings (Authorization: Bearer JWT)
    API->>API: requireAuth verifies JWT → req.userId
    API->>DB: INSERT INTO readings (user_id, reading_date, slot, value)
    DB-->>API: Created reading row (201)
    API-->>UI: 201 Created { id, reading_date, slot, value }
    UI->>UI: Compute Low (<70) / Medium (70–180) / High (>180)<br/>via src/utils/glucoseRange.js & refresh list
    end
```

---

## Screenshots & Demo Recording

- **Demo walkthrough video (~1m 44s):** [`docs/demo.mp4`](docs/demo.mp4) — shows the landing page, theme toggle, sign in with the demo account, adding and editing readings with range badges, pagination, reports, and logout.

| Landing (Dark) | Landing (Light) |
| --- | --- |
| ![Landing Dark](docs/screenshots/01-landing-dark.png) | ![Landing Light](docs/screenshots/02-landing-light.png) |

| Sign In (Dark) | Create Account (Light) |
| --- | --- |
| ![Sign In Dark](docs/screenshots/03-login-dark.png) | ![Create Account Light](docs/screenshots/04-signup-light.png) |

| Readings (Dark) | Readings (Light) |
| --- | --- |
| ![Readings Dark](docs/screenshots/05-readings-dark.png) | ![Readings Light](docs/screenshots/06-readings-light.png) |

| Edit Reading & Range Badges | Reports (Dark) | Reports (Light) |
| --- | --- | --- |
| ![Edit Reading](docs/screenshots/07-readings-edit-dark.png) | ![Reports Dark](docs/screenshots/08-reports-dark.png) | ![Reports Light](docs/screenshots/09-reports-light.png) |

---

## Prerequisites

- **Node.js** 18+ and **npm**
- **PostgreSQL** 14+ (or Docker Desktop if running via Docker Compose)

## Installation

Install dependencies for both the React client (repository root) and the Express server (`server/`):

```bash
npm install
cd server && npm install
```

## Database Setup

1. Create a PostgreSQL database (for example, `sweety`):

   ```bash
   createdb sweety
   ```

2. Apply the schema:

   ```bash
   psql -d sweety -f server/schema.sql
   ```

3. Create `server/.env` from `server/.env.example` and set your local values:

   ```bash
   cp server/.env.example server/.env
   ```

   Update `DATABASE_URL` with your PostgreSQL credentials and set a strong `JWT_SECRET`.

## Seed Demo Data

Run the seed script from the `server/` folder to create a demo user with ~4 weeks of sample readings:

```bash
cd server
npm run seed:demo
```

- **Demo email:** `demo@sweety.app`
- **Demo password:** `Demo@123` (override via `DEMO_PASSWORD` in `server/.env` if desired)

Re-running `npm run seed:demo` resets only the demo user's readings without affecting other accounts.

## Running the App

### Development (two terminals)

1. **Start the Express API** (port `5000`):

   ```bash
   cd server
   npm start
   ```

2. **Start the React dev server** (port `3000`):

   ```bash
   npm start
   ```

Open `http://localhost:3000`.

### Production Build (single server on port 5000)

Build the React app so Express serves `build/` directly:

```bash
npm run build
cd server
npm start
```

Open `http://localhost:5000`.

## Running Tests

Run the frontend unit and component tests (Jest + React Testing Library):

```bash
CI=true npm test -- --watchAll=false
```

*(Note: `server/package.json` does not currently include an automated backend test suite.)*

## Running with Docker (Optional)

Start PostgreSQL and the full Sweety app in containers:

```bash
docker compose up -d --build
```

Seed the demo user inside the running container:

```bash
docker compose exec -T app npm run seed:demo
```

Open `http://localhost:5000`. Stop the containers with `docker compose down`.

---

## API Endpoints

All `/api/readings` and `/api/reports` routes require an `Authorization: Bearer <token>` header.

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create a new user account (`name`, `email`, `password`) |
| `POST` | `/api/auth/login` | Authenticate and receive a 1-day JWT (`email`, `password`) |
| `GET` | `/api/readings` | List all readings for the signed-in user, or paginated via `?page=1&limit=10` |
| `POST` | `/api/readings` | Add a reading (`reading_date`, `slot`, `value`) |
| `PUT` | `/api/readings/:id` | Update one of the signed-in user's readings |
| `DELETE` | `/api/readings/:id` | Delete one of the signed-in user's readings |
| `GET` | `/api/reports?date=YYYY-MM-DD` | Get daily, month-to-date, and previous-month stats plus the day's readings |

---

## Project Structure

```text
.
├── docs/
│   ├── architecture.png        # Rendered architecture diagram
│   ├── demo.mp4                # End-to-end walkthrough recording
│   └── screenshots/            # Application screenshots (light & dark themes)
├── public/                     # Static HTML, icons, and web manifest
├── server/
│   ├── middleware/auth.js      # Bearer JWT verification middleware
│   ├── routes/
│   │   ├── readings.js         # CRUD & pagination routes for readings
│   │   └── reports.js          # Daily, month-to-date & monthly aggregation routes
│   ├── .env.example            # Required server environment variables
│   ├── db.js                   # PostgreSQL connection pool & DATE parser
│   ├── index.js                # Express app, auth routes & static SPA serving
│   ├── schema.sql              # PostgreSQL tables & constraints
│   └── seed-demo.js            # Demo user & sample readings seeder
├── src/
│   ├── components/             # AppHeader, Pagination, RangeLegend, ThemeToggle
│   ├── pages/                  # LandingPage, LoginPage, SignupPage, ReadingsPage, ReportsPage
│   ├── utils/                  # glucoseRange.js helper & unit tests
│   ├── App.js                  # Client-side routes
│   ├── App.test.js             # Frontend component tests
│   └── theme.js                # Light/dark theme persistence
├── .env.example                # Optional Docker Compose environment overrides
├── Dockerfile                  # Multi-stage React build + Express runtime image
└── docker-compose.yml          # App + PostgreSQL 16 local container stack
```

---

## Notes

### Assumptions

- **Daily structure:** A user logs at most one reading per time slot per day (4 slots maximum per day: Morning (fasting), After breakfast, After lunch, After dinner).
- **Value bounds:** Glucose readings are integers between `40` and `600` mg/dL, enforced in both the React form and PostgreSQL `CHECK` constraints.
- **Glucose range thresholds:** Low (`<70` mg/dL), Medium (`70–180` mg/dL), and High (`>180` mg/dL) follow common American Diabetes Association (ADA) guidance for tracking awareness only and are not medical advice.
- **User isolation:** Every reading query is scoped by `req.userId` extracted from the verified JWT `sub` claim.
- **Local dates:** Both the client and `pg`'s DATE type parser treat `reading_date` as plain `YYYY-MM-DD` strings so dates do not shift across time zones (e.g., UTC+5:30).
- **API base URL:** Frontend fetches target `http://localhost:5000` for local development and single-host production builds.

### What I'd Improve With More Time

- **Doctor / caregiver role:** Add role-based access so patients can grant read-only report access to a doctor.
- **Interactive charts & CSV export:** Add multi-week trend charts (e.g., Recharts) and one-click CSV/PDF export for doctor visits.
- **Caching:** Cache monthly and month-to-date aggregates in Redis and invalidate on reading mutations.
- **Expanded testing & CI:** Add Supertest API integration tests, Playwright end-to-end tests, and a GitHub Actions workflow.
- **Auth & security hardening:** Use `httpOnly` cookies with short-lived access tokens and refresh tokens, rate-limiting on auth routes, and a configurable `REACT_APP_API_URL`.
- **Deployment & accessibility:** Deploy to a managed cloud host with HTTPS and run a full WCAG contrast and screen-reader audit.
