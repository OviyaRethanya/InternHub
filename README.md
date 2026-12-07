# InternHub – Full-Stack Internship Board (Task 4: Secure Application Integration)

## Project Overview

**InternHub** is a responsive full-stack Internship Board web application built with **HTML, CSS, Vanilla JavaScript** on the frontend and **Node.js, Express.js, SQLite (`better-sqlite3`)** on the backend. Students can browse, search, filter, and paginate live internship listings from the REST API and submit validated internship applications that persist in SQLite.

---

## Project Structure

```text
intenship/
├── int.html                         # Frontend UI (Listings, States & Application Form)
├── style.css                        # Responsive styles, loading spinner, pagination & form UI
├── script.js                        # Fetch API integration, state handling & client validation
├── README.md                        # Root project setup & execution guide
├── TEST_REPORT.md                   # Task 4 integration & security test report
├── SECURITY_CHECKLIST.md            # Security controls summary checklist
└── internship-board-backend/
    ├── server.js                    # Express server + Helmet, CORS & Rate Limiting
    ├── package.json                 # Backend dependencies & npm scripts
    ├── README.md                    # Detailed backend API & Postman documentation
    ├── database/
    │   ├── db.js                    # SQLite connection, internships & applications tables
    │   └── internships.db           # Auto-created SQLite database (gitignored)
    ├── routes/
    │   ├── internships.js           # /api/internships routes
    │   └── applications.js          # /api/applications routes
    ├── controllers/
    │   ├── internshipController.js  # CRUD, pagination, search & filters
    │   └── applicationController.js # Create & list internship applications
    ├── middleware/
    │   ├── security.js              # Helmet, CORS allowlist & express-rate-limit
    │   ├── sanitize.js              # Input sanitization helper
    │   ├── validateInternship.js    # Internship payload & ID validation
    │   ├── validateApplication.js   # Application payload validation
    │   └── errorHandler.js          # 404 & centralized safe error handler
    ├── data/
    │   └── seed.js                  # Idempotent 12-internship seed script
    └── postman/
        └── internship-board-api.postman_collection.json
```

---

## Features Implemented (Task 3 + Task 4)

- **Live Backend Integration (`fetch`):** Dynamically loads internships from `http://localhost:5000/api/internships` with pagination, search (title, company, skills), domain filter, and location filter.
- **UI States:** Displays Loading spinner, Success results count, Empty state (with Reset Search), and API Failure error state (with Try Again retry button).
- **Internship Application Form:** Includes Internship Selection (auto-filled when clicking **Apply Now →** on any card), Full Name, Email, Phone Number, Education, and Skills with both client-side and server-side validation.
- **SQLite Persistence:** Stores both `internships` and `applications` (with `FOREIGN KEY` reference to `internships`) in `internship-board-backend/database/internships.db`.
- **API Security:**
  - Secure HTTP headers via **Helmet**.
  - Rate limiting via **express-rate-limit** (`/api` general limit + stricter `POST /api/applications` limit).
  - Configured **CORS** allowlist for local frontend origins.
  - Parameterized SQL queries across all endpoints and XSS-safe DOM rendering (`textContent`).
  - Input sanitization and centralized error handling without leaking stack traces or DB internals.

---

## Setup & Execution Instructions

### 1. Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher) and `npm`

### 2. Install Backend Dependencies

```bash
cd internship-board-backend
npm install
```

*(On Windows PowerShell if script execution policy blocks `npm.ps1`, use `npm.cmd install`.)*

### 3. Initialize & Seed the SQLite Database

```bash
npm run seed
```

### 4. Start the Backend Server

```bash
npm run dev
```

Or in standard mode:

```bash
npm start
```

The backend API will run at `http://localhost:5000`:
- Health Check: `http://localhost:5000/api/health`
- Internships API: `http://localhost:5000/api/internships`
- Applications API: `http://localhost:5000/api/applications`

### 5. Run the Frontend

Serve the project root folder using **VS Code Live Server** (e.g., `http://localhost:5500/int.html`) or any local static server:

```bash
npx serve .
```

Then open `http://localhost:5500/int.html` (or the port shown by your static server) in your browser.

---

## Documentation & Reports

- Backend API & Postman Guide: [internship-board-backend/README.md](./internship-board-backend/README.md)
- Integration & Security Test Report: [TEST_REPORT.md](./TEST_REPORT.md)
- Security Checklist: [SECURITY_CHECKLIST.md](./SECURITY_CHECKLIST.md)
