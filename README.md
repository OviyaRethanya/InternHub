# InternHub – Full-Stack Internship Board (Capstone Project)

## Project Overview

**InternHub** is a production-ready, full-stack Internship Board web application built with **HTML5, CSS3, and Vanilla JavaScript** on the frontend and **Node.js, Express.js, and SQLite (`better-sqlite3`)** on the backend. Students can browse, search, filter, paginate, inspect detailed role cards, and submit validated internship applications that persist in SQLite.

---

## Project Objectives

- Provide an accessible, responsive internship discovery and application portal across mobile, tablet, and desktop screens.
- Connect the frontend cleanly to a persistent Node.js + Express REST API using the browser `fetch()` API.
- Enforce strong API security with **Helmet**, **express-rate-limit**, configured **CORS**, input sanitization, parameterized SQL queries, and safe centralized error handling.
- Support structured HTTP request logging, database-aware health checks (`/api/health`), and cloud-ready environment configuration without exposing secrets.

---

## Features

### Frontend Features ([int.html](int.html), [style.css](style.css), [script.js](script.js))
- **Responsive Portal Layout:** Sticky navigation bar, hero section with live board metrics (`Live Opportunities`, `Hiring Companies`, `Career Domains`), filterable card grid, application section, and footer.
- **Live Search, Filtering & Pagination:** Search by title, company, or skills (debounced), filter by domain and location, and browse `9` internships per page with Previous/Next controls.
- **UI States & Error Recovery:** Loading spinner, live result count, empty state with **Reset Search**, and API error alert with **Try Again** retry button.
- **Accessible Quick-View Modal:** Click **Details** on any card to inspect full description, stipend, duration, location, and skill badges (`Escape` key and focus restoration supported).
- **Validated Application Form:** Click **Apply Now →** to pre-select a role, fill applicant name, email, phone, education, and skills with inline client-side validation and clear success/error feedback.
- **Accessibility & Security:** Keyboard skip link (`Skip to main content`), WCAG AA colour contrast, visible focus rings, `alt` text, `aria-live` status updates, and XSS-safe DOM rendering (`textContent`).

### Backend & Security Features (`internship-board-backend/`)
- **REST API Endpoints:** Full CRUD for `/api/internships`, `POST`/`GET /api/applications`, and `GET /api/health`.
- **SQLite Persistence (`better-sqlite3`):** Persistent `internships` and `applications` tables in WAL mode with foreign key constraints (`PRAGMA foreign_keys = ON`).
- **Idempotent Seeding:** `data/seed.js` inserts 12 sample internships across 8 domains without creating duplicates on re-run.
- **Security Controls:** Helmet HTTP headers, `express-rate-limit` (`100` req/15 min on `/api/*`, `15` submissions/15 min on `POST /api/applications`), CORS origin allowlist, `50kb` JSON payload cap, `<`/`>` & control-character sanitization, parameterized SQL queries, and `trust proxy` support.
- **Observability:** Timestamped HTTP request/response logger (`middleware/requestLogger.js`) with latency (`ms`) and enhanced `/api/health` diagnostics (`uptimeSeconds`, `environment`, `internshipsCount`, `applicationsCount`, `503` on DB failure).

---

## Technologies Used

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | HTML5, CSS3 (CSS Variables, Grid, Flexbox), Vanilla JavaScript (ES6+, Fetch API) |
| **Backend** | Node.js (`>=18`), Express.js (`^4.21.2`) |
| **Database** | SQLite via `better-sqlite3` (`^13.2.0`) |
| **Security & Middleware** | `helmet` (`^8.3.0`), `express-rate-limit` (`^8.7.5`), `cors` (`^2.8.5`), custom sanitization & validation |
| **Dev & Testing** | `nodemon` (`^3.1.9`), Postman (`postman/internship-board-api.postman_collection.json`) |

---

## Frontend & Backend Architecture

```text
+-----------------------------------+        HTTP / JSON (fetch)        +---------------------------------------+
|  Frontend (int.html / script.js)  |  ------------------------------>  |  Express Server (server.js :5000)     |
|  - Live search, filters & paging  |  <------------------------------  |  - Helmet, CORS, Rate Limit, Logger   |
|  - Details modal & UI states      |                                   |  - /api/health                        |
|  - Validated Application Form     |     Single-service static host    |  - /api/internships & /api/applications|
+-----------------------------------+     (GET /, /style.css, /script.js)+-------------------+-------------------+
                                                                                            |
                                                                                            | better-sqlite3 (Prepared SQL)
                                                                                            v
                                                                        +---------------------------------------+
                                                                        |  SQLite (database/internships.db)     |
                                                                        |  - internships table (12 seeded rows) |
                                                                        |  - applications table (FK -> intern.) |
                                                                        +---------------------------------------+
```

- **Environment-aware API URL:** `script.js` automatically uses `${window.location.origin}/api` when served directly from Express (`http://localhost:5000/` or a deployed domain) and falls back to `http://localhost:5000/api` when opened via VS Code Live Server (`http://localhost:5500/int.html`) or `file://`.

---

## Database Details & Persistence

The SQLite database is configured in `internship-board-backend/database/db.js`:
- **Location:** Defaults to `internship-board-backend/database/internships.db` and supports an optional `DB_PATH` environment variable for cloud persistent disks.
- **Automatic Initialization:** Running `server.js` or `data/seed.js` automatically creates the parent directory, opens SQLite in WAL mode, enables `PRAGMA foreign_keys = ON`, and executes `CREATE TABLE IF NOT EXISTS` for both tables.
- **Tables:**
  1. **`internships`**: `id`, `title`, `company`, `domain`, `location`, `stipend` (`CHECK (stipend >= 0)`), `duration`, `description`, `skills` (JSON string), `created_at`.
  2. **`applications`**: `id`, `internship_id` (`FOREIGN KEY` referencing `internships(id) ON DELETE CASCADE`), `applicant_name`, `email`, `phone`, `education`, `skills` (JSON string), `created_at`.
- **Persistence:** Both seeded internships and submitted applications remain saved on disk across server restarts. Database files (`*.db`, `*.db-shm`, `*.db-wal`) and `.env` files are excluded from Git via `.gitignore` so local data and secrets are never committed.

---

## Project Folder Structure

```text
intenship/
├── int.html                                 # Main frontend portal & application form
├── style.css                                # Responsive styles, design tokens & modal UI
├── script.js                                # Fetch API integration, modal & form validation
├── README.md                                # Capstone project documentation (this file)
├── WALKTHROUGH.md                           # 3–5 minute video walkthrough script
├── TEST_REPORT.md                           # Integration, validation & security test report
├── SECURITY_CHECKLIST.md                    # Security controls verification checklist
├── .gitignore                               # Root Git ignore rules (.env, *.db, node_modules)
└── internship-board-backend/
    ├── server.js                            # Express entry point, health check & static UI routes
    ├── package.json                         # Backend dependencies, Node engine & scripts
    ├── .env.example                         # Safe environment variable template
    ├── .gitignore                           # Backend Git ignore rules
    ├── README.md                            # Detailed backend API & Postman guide
    ├── database/
    │   ├── db.js                            # SQLite connection & table setup
    │   └── internships.db                   # Auto-created SQLite DB (gitignored)
    ├── routes/
    │   ├── internships.js                   # /api/internships router
    │   └── applications.js                  # /api/applications router
    ├── controllers/
    │   ├── internshipController.js          # Internship CRUD, pagination, search & filters
    │   └── applicationController.js         # Application submission & listing
    ├── middleware/
    │   ├── security.js                      # Helmet, CORS allowlist & express-rate-limit
    │   ├── requestLogger.js                 # Structured HTTP request/latency logger
    │   ├── sanitize.js                      # Input text sanitization helper
    │   ├── validateInternship.js            # Internship payload & ID validation
    │   ├── validateApplication.js           # Application payload validation
    │   └── errorHandler.js                  # 404 handler & centralized safe error handler
    ├── data/
    │   └── seed.js                          # Idempotent 12-internship seed script
    └── postman/
        └── internship-board-api.postman_collection.json
```

---

## Installation & Running Instructions

### 1. Prerequisites
- **Node.js** `v18.0.0` or higher (`node -v`)
- **npm** (`npm -v`)

### 2. Install Backend Dependencies
```bash
cd internship-board-backend
npm install
```
*(On Windows PowerShell, if `npm.ps1` is blocked by execution policy, use `npm.cmd install`.)*

### 3. Configure Environment Variables (Optional)
Copy the template if you want custom settings (never commit `.env` to Git):
```bash
cp .env.example .env
```
In PowerShell:
```powershell
Copy-Item .env.example .env
```

### 4. Seed Sample Internships
```bash
npm run seed
```
*(Safe to run multiple times; existing `(title, company)` pairs are skipped.)*

### 5. Run the Application

**Option A – Single-Service Mode (Recommended):**
```bash
npm run dev
```
*(Or `npm start` for standard Node execution.)*  
Then open **`http://localhost:5000/`** in your browser — Express serves both the frontend UI and `/api/*` endpoints.

**Option B – Separate Frontend Static Server + Backend API:**
1. Start backend in `internship-board-backend/`: `npm run dev` (`http://localhost:5000`)
2. Serve the root folder with VS Code Live Server (`http://localhost:5500/int.html`) or `npx serve .` from the root directory.

---

## API Endpoint Documentation

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description | Success Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Server uptime & SQLite readiness (`internshipsCount`, `applicationsCount`) | `200` (`503` if DB down) |
| `GET` | `/api/internships` | List internships (`page`, `limit`, `search`, `domain`, `location`) | `200` |
| `GET` | `/api/internships/:id` | Retrieve a single internship by ID | `200` |
| `POST` | `/api/internships` | Create a new internship record | `201` |
| `PUT` | `/api/internships/:id` | Update an existing internship record | `200` |
| `DELETE` | `/api/internships/:id` | Delete an internship record | `200` |
| `GET` | `/api/applications` | List submitted applications (`page`, `limit`, `internship_id`) | `200` |
| `POST` | `/api/applications` | Submit and store a validated internship application | `201` |

For full JSON request/response examples, see [internship-board-backend/README.md](./internship-board-backend/README.md).

---

## Testing Instructions

1. **Automated Capstone Test Suite (Functional, Security, Regression, Accessibility & Performance):**
   ```bash
   cd internship-board-backend
   npm test
   ```
   *(On Windows PowerShell use `npm.cmd test`. Also check frontend syntax with `node --check script.js` from root.)*
2. **Postman API Collection:**
   - Import `internship-board-backend/postman/internship-board-api.postman_collection.json` into Postman.
   - Start the backend (`npm run dev`), seed the database (`npm run seed`), and run all 11 requests (Health Check, GET/POST/PUT/DELETE Internships, Validation Errors, and POST/GET Applications).
3. **Frontend & Responsive Manual Checklist:**
   - Open `http://localhost:5000/` and inspect DevTools (**Console** & **Network**) for zero errors.
   - Test search, domain/location filters, **Clear Filters**, pagination, **Details** modal (`Escape` key), and **Apply Now →** form validation + submission.
   - Stop the backend briefly and click **Try Again** to verify the error and retry recovery flow.
   - Use DevTools Device Toolbar (`375px` mobile, `768px` tablet, `1280px` desktop) to verify responsive layout.
4. **Recorded Results:** See [TEST_REPORT.md](./TEST_REPORT.md) and [SECURITY_CHECKLIST.md](./SECURITY_CHECKLIST.md).

---

## Deployment Instructions (Single-Service Node.js Host)

You can deploy the entire application as a single web service (e.g., **Render**, **Railway**, or a VPS):

1. **Repository Root:** Push the repository root (`intenship/`) to GitHub (verify `.env`, `node_modules/`, and `*.db` are ignored via `git status`).
2. **Build Command:**
   ```bash
   cd internship-board-backend && npm install
   ```
3. **Start Command:**
   ```bash
   cd internship-board-backend && node data/seed.js && npm start
   ```
4. **Environment Variables on Host:**
   - `NODE_ENV=production`
   - `TRUST_PROXY=true`
   - `DB_PATH=/var/data/internships.db` *(attach a persistent disk/volume at `/var/data` so SQLite data survives redeploys)*
   - `ALLOWED_ORIGINS=https://your-app-domain.onrender.com`
   - `API_RATE_LIMIT_MAX=100`
   - `APP_RATE_LIMIT_MAX=15`
5. **Health Check Path:** Set the platform health check URL to `/api/health`.

---

## Troubleshooting Common Errors

| Issue | Likely Cause | Fix |
| :--- | :--- | :--- |
| **`npm : File ... npm.ps1 cannot be loaded`** | Windows PowerShell script execution policy | Run `npm.cmd install`, `npm.cmd run seed`, `npm.cmd run dev` instead of `npm`. |
| **`Error: listen EADDRINUSE :::5000`** | Another server instance is already using port `5000` | Stop the existing terminal process (`Ctrl+C`) or set a different `PORT` in `.env`. |
| **UI shows `"Cannot connect to http://localhost:5000"`** | Express backend server is not running | Start the backend (`cd internship-board-backend && npm.cmd run dev`) and click **Try Again**. |
| **`429 Too Many Requests`** | Exceeded `100` API requests or `15` application POSTs within 15 minutes | Wait for the 15-minute window to reset, or restart the local dev server during testing. |
| **CORS blocked in browser console** | Frontend opened from an unlisted port/origin | Add your frontend origin to `ALLOWED_ORIGINS` in `.env` and restart the server, or open `http://localhost:5000/`. |
| **`better-sqlite3` fails to load after Node upgrade** | Native binary compiled for a different Node ABI | Reinstall dependencies inside `internship-board-backend/`: `npm.cmd rebuild better-sqlite3`. |

---

## Walkthrough & Documentation Links

- Project Demo Script: [WALKTHROUGH.md](./WALKTHROUGH.md)
- Backend API & Postman Guide: [internship-board-backend/README.md](./internship-board-backend/README.md)
- Integration & Security Test Report: [TEST_REPORT.md](./TEST_REPORT.md)
- Security Checklist: [SECURITY_CHECKLIST.md](./SECURITY_CHECKLIST.md)
