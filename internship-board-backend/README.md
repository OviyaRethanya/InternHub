# Internship Board Backend – REST API with SQLite

## Project Description

The **Internship Board Backend** is a complete, beginner-friendly RESTful API built with **Node.js**, **Express.js**, and **SQLite (`better-sqlite3`)**. It provides persistent storage, full CRUD operations, input validation, pagination, search and domain filtering, consistent JSON response formatting, and centralized error handling for an Internship Board application.

---

## Objectives

- Build a structured Node.js and Express.js backend following clean MVC-style separation (`routes`, `controllers`, `middleware`, `database`, `data`).
- Persist internship records in a local SQLite database (`database/internships.db`) so data survives server restarts.
- Implement all five REST API endpoints (`GET` all, `GET` by ID, `POST`, `PUT`, `DELETE`) plus a `/api/health` endpoint.
- Validate all incoming payloads and query parameters with clear, user-friendly error messages.
- Support pagination (`page` and `limit`), keyword search (`title` and `company`), and `domain` filtering using safe parameterized SQL queries.
- Provide an idempotent seed script with sample internship records across multiple domains.

---

## Technologies Used

- **Node.js** – JavaScript runtime environment
- **Express.js** – Web framework for building REST APIs
- **SQLite** – Lightweight file-based relational database
- **better-sqlite3** – Fast, synchronous SQLite driver for Node.js
- **Helmet** – Sets secure HTTP response headers
- **express-rate-limit** – Protects API endpoints from abuse and brute-force bursts
- **CORS** – Configured Cross-Origin Resource Sharing for frontend integration
- **Nodemon** – Development utility that restarts the server on code changes
- **Postman** – API client for testing all endpoints

---

## Project Folder Structure

```text
internship-board-backend/
│
├── database/
│   ├── db.js                  # SQLite connection and table initialization
│   └── internships.db         # Auto-generated SQLite database file (gitignored)
│
├── routes/
│   ├── internships.js         # Express routes for /api/internships
│   └── applications.js        # Express routes for /api/applications
│
├── controllers/
│   ├── internshipController.js  # CRUD, pagination, search, and filters
│   └── applicationController.js # Create and list internship applications
│
├── middleware/
│   ├── security.js            # Helmet, configured CORS, and rate limiters
│   ├── requestLogger.js       # Structured HTTP request/latency logger
│   ├── sanitize.js            # Input text sanitization helper
│   ├── errorHandler.js        # AppError class, 404 handler, and centralized error handler
│   ├── validateInternship.js  # Internship payload and route ID validation
│   └── validateApplication.js # Application payload validation
│
├── data/
│   └── seed.js                # Idempotent seed script with 12 sample internships
│
├── tests/
│   └── capstone.test.js       # Automated functional, security, a11y, perf & regression tests
│
├── postman/
│   └── internship-board-api.postman_collection.json # Importable Postman collection
│
├── server.js                  # Express server entry point, /api/health & UI routes
├── package.json               # Dependencies, Node engine, and npm scripts
├── .env.example               # Environment configuration template (no real secrets)
├── .gitignore                 # Ignores node_modules, .env, database files, and logs
└── README.md                  # Complete backend documentation
```

---

## Database Schema

Table name: **`internships`**

| Column       | Type      | Constraints                               | Description                        |
| ------------ | --------- | ----------------------------------------- | ---------------------------------- |
| `id`         | `INTEGER` | `PRIMARY KEY AUTOINCREMENT`               | Unique internship identifier       |
| `title`      | `TEXT`    | `NOT NULL`                                | Internship role title              |
| `company`    | `TEXT`    | `NOT NULL`                                | Hiring company name                |
| `domain`     | `TEXT`    | `NOT NULL`                                | Internship category/domain         |
| `location`   | `TEXT`    | `NOT NULL`                                | Work location (City or Remote)     |
| `stipend`    | `NUMERIC` | `NOT NULL CHECK (stipend >= 0)`           | Monthly stipend (non-negative)     |
| `duration`   | `TEXT`    | `NOT NULL`                                | Duration (e.g., `3 Months`)        |
| `description`| `TEXT`    | `NOT NULL`                                | Role summary and responsibilities  |
| `skills`     | `TEXT`    | `NOT NULL`                                | JSON array string of skills        |
| `created_at` | `DATETIME`| `DEFAULT CURRENT_TIMESTAMP`               | Record creation timestamp          |

Table name: **`applications`**

| Column           | Type       | Constraints                                                | Description                          |
| ---------------- | ---------- | ---------------------------------------------------------- | ------------------------------------ |
| `id`             | `INTEGER`  | `PRIMARY KEY AUTOINCREMENT`                                | Unique application identifier        |
| `internship_id`  | `INTEGER`  | `NOT NULL, FOREIGN KEY -> internships(id) ON DELETE CASCADE`| Selected internship ID              |
| `applicant_name` | `TEXT`     | `NOT NULL`                                                 | Applicant full name                  |
| `email`          | `TEXT`     | `NOT NULL`                                                 | Applicant email address              |
| `phone`          | `TEXT`     | `NOT NULL`                                                 | Applicant phone number               |
| `education`      | `TEXT`     | `NOT NULL`                                                 | Applicant education background       |
| `skills`         | `TEXT`     | `NOT NULL`                                                 | JSON array string of applicant skills|
| `created_at`     | `DATETIME` | `DEFAULT CURRENT_TIMESTAMP`                                | Submission timestamp                 |

---

## Installation & Setup Instructions

### 1. Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- npm (comes bundled with Node.js)

### 2. Clone or Navigate to the Project Folder

```bash
cd internship-board-backend
```

### 3. Install Dependencies

Run the following command to install all required packages (`express`, `better-sqlite3`, `cors`, `helmet`, `express-rate-limit`, and `nodemon`):

```bash
npm install
```

*(On Windows PowerShell if `npm.ps1` is restricted, run `npm.cmd install`. If setting up from scratch:)*

```bash
npm install express better-sqlite3 cors helmet express-rate-limit
npm install --save-dev nodemon
```

### 4. Environment Configuration (`.env.example`)

Copy `.env.example` to `.env` only if you need to override defaults (never commit `.env` to Git):

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `5000` | HTTP port for the Express server |
| `NODE_ENV` | `development` | Runtime environment (`development` or `production`) |
| `TRUST_PROXY` | `false` | Set `true` behind Render/Railway/Nginx proxies for accurate rate limiting |
| `DB_PATH` | `./database/internships.db` | Optional SQLite file path for cloud persistent disks |
| `ALLOWED_ORIGINS` | `localhost` dev ports | Comma-separated additional CORS origins |
| `API_RATE_LIMIT_MAX` | `100` | Max requests per 15 minutes on `/api/*` |
| `APP_RATE_LIMIT_MAX` | `15` | Max submissions per 15 minutes on `POST /api/applications` |

### 5. Database Setup & Seed Data

The SQLite database file (`database/internships.db`) and the `internships` table are created automatically when either the seed script or server runs.

To insert the 12 sample internship records across 8 domains (**Web Development**, **Python Development**, **Java Development**, **Data Science**, **UI/UX Design**, **Cyber Security**, **Digital Marketing**, and **Machine Learning**):

```bash
npm run seed
```

> **Note:** `data/seed.js` checks whether each `(title, company)` pair already exists before inserting, so running `npm run seed` multiple times will **not** create duplicate records.

### 5. Run the Project

**Start in production mode:**

```bash
npm start
```

**Start in development mode (with Nodemon auto-reload):**

```bash
npm run dev
```

By default, the server runs on:

```text
http://localhost:5000
```

---

## API Endpoint Documentation

### Base URL

```text
http://localhost:5000/api
```

### Endpoints Summary

| Method   | Endpoint                | Description                                            |
| -------- | ----------------------- | ------------------------------------------------------ |
| `GET`    | `/api/health`           | Check server uptime and SQLite table readiness         |
| `GET`    | `/api/internships`      | List internships with pagination, search, and filtering|
| `GET`    | `/api/internships/:id`  | Retrieve a single internship by ID                     |
| `POST`   | `/api/internships`      | Create a new internship record                         |
| `PUT`    | `/api/internships/:id`  | Update an existing internship record                   |
| `DELETE` | `/api/internships/:id`  | Delete an internship record by ID                      |
| `GET`    | `/api/applications`     | List submitted applications (paginated)                |
| `POST`   | `/api/applications`     | Submit and store a validated internship application    |

---

### 1. Health Check

**`GET /api/health`**

**Response (`200 OK`):**

```json
{
  "success": true,
  "message": "Internship Board API is healthy and running",
  "data": {
    "status": "UP",
    "environment": "development",
    "uptimeSeconds": 14,
    "database": {
      "status": "connected",
      "internshipsCount": 12,
      "applicationsCount": 0
    },
    "timestamp": "2026-12-08T14:04:54.510Z"
  }
}
```

If SQLite is unavailable, `/api/health` returns **`503 Service Unavailable`** with `status: "DOWN"`.

---

### 2. List Internships (Pagination, Search & Domain Filter)

**`GET /api/internships`**

**Optional Query Parameters:**

| Parameter | Type   | Default | Description                                                     |
| --------- | ------ | ------- | --------------------------------------------------------------- |
| `page`    | Number | `1`     | Page number (positive integer `>= 1`)                           |
| `limit`   | Number | `10`    | Records per page (`1` to `100`)                                 |
| `search`   | String | `""`    | Case-insensitive search matching `title`, `company`, or `skills` |
| `domain`   | String | `""`    | Case-insensitive exact match on `domain` (e.g., `Data Science`)  |
| `location` | String | `""`    | Case-insensitive exact match on `location` (e.g., `Remote`)      |

**Example Request:**

```text
GET http://localhost:5000/api/internships?page=1&limit=5&search=Developer&domain=Web%20Development
```

**Response (`200 OK`):**

```json
{
  "success": true,
  "message": "Internships retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "Frontend Web Developer Intern",
      "company": "PixelCraft Studio",
      "domain": "Web Development",
      "location": "Bengaluru",
      "stipend": 15000,
      "duration": "3 Months",
      "description": "Build responsive user interfaces using HTML, CSS, JavaScript, and modern REST API integrations.",
      "skills": ["HTML", "CSS", "JavaScript", "Responsive Design"],
      "created_at": "2026-12-03 07:15:00"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "limit": 5,
    "totalRecords": 1,
    "totalPages": 1
  }
}
```

---

### 3. Get Internship Details

**`GET /api/internships/:id`**

**Example Request:**

```text
GET http://localhost:5000/api/internships/1
```

**Success Response (`200 OK`):**

```json
{
  "success": true,
  "message": "Internship retrieved successfully",
  "data": {
    "id": 1,
    "title": "Frontend Web Developer Intern",
    "company": "PixelCraft Studio",
    "domain": "Web Development",
    "location": "Bengaluru",
    "stipend": 15000,
    "duration": "3 Months",
    "description": "Build responsive user interfaces using HTML, CSS, JavaScript, and modern REST API integrations.",
    "skills": ["HTML", "CSS", "JavaScript", "Responsive Design"],
    "created_at": "2026-12-03 07:15:00"
  }
}
```

**Not Found Response (`404 Not Found`):**

```json
{
  "success": false,
  "message": "Internship not found"
}
```

---

### 4. Create Internship

**`POST /api/internships`**

**Request Headers:**

```text
Content-Type: application/json
```

**Request Body:**

```json
{
  "title": "Frontend Developer Intern",
  "company": "TechNova Solutions",
  "domain": "Web Development",
  "location": "Bengaluru",
  "stipend": 15000,
  "duration": "3 Months",
  "description": "Work on responsive web interfaces and integrate REST APIs using JavaScript.",
  "skills": ["HTML", "CSS", "JavaScript", "REST APIs"]
}
```

> **Note:** `skills` accepts either an array of strings (e.g., `["HTML", "CSS"]`) or a comma-separated string (e.g., `"HTML, CSS"`).

**Success Response (`201 Created`):**

```json
{
  "success": true,
  "message": "Internship created successfully",
  "data": {
    "id": 13,
    "title": "Frontend Developer Intern",
    "company": "TechNova Solutions",
    "domain": "Web Development",
    "location": "Bengaluru",
    "stipend": 15000,
    "duration": "3 Months",
    "description": "Work on responsive web interfaces and integrate REST APIs using JavaScript.",
    "skills": ["HTML", "CSS", "JavaScript", "REST APIs"],
    "created_at": "2026-12-03 07:25:00"
  }
}
```

**Validation Error Response (`400 Bad Request`):**

```json
{
  "success": false,
  "message": "Title is required and cannot be empty",
  "errors": [
    "Title is required and cannot be empty"
  ]
}
```

---

### 5. Update Internship

**`PUT /api/internships/:id`**

**Example Request:**

```text
PUT http://localhost:5000/api/internships/13
```

**Request Body:**

```json
{
  "title": "Junior Frontend Developer Intern",
  "company": "TechNova Solutions",
  "domain": "Web Development",
  "location": "Remote",
  "stipend": 18000,
  "duration": "6 Months",
  "description": "Develop and optimize responsive web applications and REST API integrations.",
  "skills": ["HTML", "CSS", "JavaScript", "Git"]
}
```

**Success Response (`200 OK`):**

```json
{
  "success": true,
  "message": "Internship updated successfully",
  "data": {
    "id": 13,
    "title": "Junior Frontend Developer Intern",
    "company": "TechNova Solutions",
    "domain": "Web Development",
    "location": "Remote",
    "stipend": 18000,
    "duration": "6 Months",
    "description": "Develop and optimize responsive web applications and REST API integrations.",
    "skills": ["HTML", "CSS", "JavaScript", "Git"],
    "created_at": "2026-12-03 07:25:00"
  }
}
```

---

### 6. Delete Internship

**`DELETE /api/internships/:id`**

**Example Request:**

```text
DELETE http://localhost:5000/api/internships/13
```

**Success Response (`200 OK`):**

```json
{
  "success": true,
  "message": "Internship deleted successfully",
  "data": {
    "id": 13,
    "title": "Junior Frontend Developer Intern",
    "company": "TechNova Solutions",
    "domain": "Web Development",
    "location": "Remote",
    "stipend": 18000,
    "duration": "6 Months",
    "description": "Develop and optimize responsive web applications and REST API integrations.",
    "skills": ["HTML", "CSS", "JavaScript", "Git"],
    "created_at": "2026-12-03 07:25:00"
  }
}
```

---

## HTTP Status Codes

| Status Code | Meaning               | When Used                                                 |
| ----------- | --------------------- | --------------------------------------------------------- |
| `200`       | OK                    | Successful `GET`, `PUT`, `DELETE`, or health check        |
| `201`       | Created               | New internship created successfully via `POST`            |
| `400`       | Bad Request           | Missing/invalid fields, invalid ID, or invalid pagination |
| `404`       | Not Found             | Internship ID not found or unknown API route              |
| `413`       | Payload Too Large     | Request body exceeds the `50kb` JSON size limit           |
| `429`       | Too Many Requests     | Rate limit exceeded (`apiLimiter` or `applicationLimiter`)|
| `500`       | Internal Server Error | Unexpected server or database error                       |
| `503`       | Service Unavailable   | Database unavailable during `/api/health` check           |

---

## Postman Testing Instructions

You can import `postman/internship-board-api.postman_collection.json` directly into Postman (**File → Import**) or create requests manually using the checklist below:

1. **Start the server** (`npm run dev` or `npm start`) and seed data (`npm run seed`).
2. **Test Health Check:** `GET http://localhost:5000/api/health` → Expect `200 OK`.
3. **Test GET All Internships:** `GET http://localhost:5000/api/internships` → Expect `200 OK` with `data` array and `pagination` object.
4. **Test Pagination:** `GET http://localhost:5000/api/internships?page=2&limit=5` → Verify `currentPage: 2`, `limit: 5`, and remaining records.
5. **Test Invalid Pagination:** `GET http://localhost:5000/api/internships?page=0&limit=-2` → Expect `400 Bad Request`.
6. **Test Search:** `GET http://localhost:5000/api/internships?search=Python` → Verify matching `title` or `company`.
7. **Test Domain Filtering:** `GET http://localhost:5000/api/internships?domain=Data%20Science` → Verify only `Data Science` records return.
8. **Test Combined Filter + Pagination:** `GET http://localhost:5000/api/internships?domain=Web%20Development&search=Intern&page=1&limit=2`.
9. **Test GET By ID:** `GET http://localhost:5000/api/internships/1` → Expect `200 OK`.
10. **Test Non-Existing ID:** `GET http://localhost:5000/api/internships/99999` → Expect `404 Not Found`.
11. **Test Invalid ID:** `GET http://localhost:5000/api/internships/abc` → Expect `400 Bad Request`.
12. **Test POST Create Internship:**
    - Method: `POST`, URL: `http://localhost:5000/api/internships`
    - Header: `Content-Type: application/json`
    - Body (raw JSON):
      ```json
      {
        "title": "Cloud Engineering Intern",
        "company": "SkyScale Systems",
        "domain": "Web Development",
        "location": "Remote",
        "stipend": 17000,
        "duration": "4 Months",
        "description": "Assist with backend deployments, REST APIs, and server monitoring.",
        "skills": ["Node.js", "Linux", "Docker"]
      }
      ```
    - Expect `201 Created` and note the returned `id`.
13. **Test Missing Fields / Invalid Input (`POST`):**
    - Omit `title` or send `"stipend": -500` → Expect `400 Bad Request` with a clear error message.
14. **Test PUT Update Internship:**
    - Method: `PUT`, URL: `http://localhost:5000/api/internships/<created_id>`
    - Body (raw JSON):
      ```json
      {
        "title": "Cloud & Backend Intern",
        "company": "SkyScale Systems",
        "domain": "Web Development",
        "location": "Bengaluru",
        "stipend": 20000,
        "duration": "6 Months",
        "description": "Build and deploy scalable Express APIs.",
        "skills": ["Node.js", "Express.js", "SQLite"]
      }
      ```
    - Expect `200 OK`.
15. **Test DELETE Internship:**
    - Method: `DELETE`, URL: `http://localhost:5000/api/internships/<created_id>` → Expect `200 OK`.
    - Repeat the same `DELETE` request → Expect `404 Not Found`.

---

## Frontend Integration (HTML, CSS & Vanilla JavaScript)

Your existing HTML/CSS/JavaScript Internship Board frontend can fetch data directly from `http://localhost:5000/api/internships` because CORS is enabled on the Express server.

### Example: Fetching and Displaying Internships

Add or adapt this snippet in your frontend JavaScript file:

```javascript
const API_URL = 'http://localhost:5000/api/internships';

async function loadInternships({ page = 1, limit = 10, search = '', domain = '' } = {}) {
  const params = new URLSearchParams({ page, limit });
  if (search) params.append('search', search);
  if (domain) params.append('domain', domain);

  try {
    const response = await fetch(`${API_URL}?${params.toString()}`);
    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Failed to load internships');
    }

    renderInternships(result.data, result.pagination);
  } catch (error) {
    console.error('Error loading internships:', error);
    document.getElementById('internship-list').innerHTML =
      `<p class="error">${error.message}</p>`;
  }
}

function renderInternships(internships, pagination) {
  const container = document.getElementById('internship-list');

  if (!internships.length) {
    container.innerHTML = '<p>No internships found.</p>';
    return;
  }

  container.innerHTML = internships
    .map((item) => {
      const skillsText = Array.isArray(item.skills)
        ? item.skills.join(', ')
        : item.skills;

      return `
        <div class="internship-card">
          <h3>${item.title}</h3>
          <p><strong>Company:</strong> ${item.company}</p>
          <p><strong>Domain:</strong> ${item.domain}</p>
          <p><strong>Location:</strong> ${item.location}</p>
          <p><strong>Stipend:</strong> ₹${item.stipend}/month</p>
          <p><strong>Duration:</strong> ${item.duration}</p>
          <p>${item.description}</p>
          <p><strong>Skills:</strong> ${skillsText}</p>
        </div>
      `;
    })
    .join('');

  console.log(
    `Showing page ${pagination.currentPage} of ${pagination.totalPages} (${pagination.totalRecords} total)`
  );
}

// Load internships when the page opens
document.addEventListener('DOMContentLoaded', () => loadInternships());
```

### Example: Submitting an Internship Application (`POST /api/applications`)

```javascript
async function submitApplication(applicationData) {
  const response = await fetch('http://localhost:5000/api/applications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(applicationData)
  });

  const result = await response.json();
  if (!response.ok || !result.success) {
    throw new Error(result.message || 'Application submission failed');
  }

  return result.data;
}
```

### Task 4 Security Controls

- **Helmet:** Adds secure HTTP response headers across all routes.
- **Rate Limiting (`express-rate-limit`):** `100` requests per 15 minutes on `/api/*`, and `15` submissions per 15 minutes on `POST /api/applications`.
- **CORS Allowlist:** Configured for local frontend origins (`localhost` / `127.0.0.1` dev ports and `ALLOWED_ORIGINS` env variable).
- **Input Sanitization & Validation:** Strips control characters and `<`/`>` tags, enforces `50kb` JSON body limit, validates all internship/application fields, and uses parameterized SQLite queries throughout.

---

## Screenshots

*(Add screenshots of your Postman tests and running server here before submitting your assignment.)*

- `GET /api/health` – Server & SQLite status check
- `GET /api/internships` – Paginated list response in Postman
- `POST /api/internships` – Creating a new internship (`201 Created`)
- `PUT /api/internships/:id` – Updating an existing internship (`200 OK`)
- `DELETE /api/internships/:id` – Deleting an internship (`200 OK`)
- Validation Error (`400 Bad Request`) & Not Found (`404 Not Found`)

---

## GitHub Repository Submission Instructions

Follow these steps to upload the project to a public GitHub repository:

1. **Initialize Git in your project folder:**
   ```bash
   git init
   ```
2. **Verify `.gitignore` is working** (ensure `node_modules/` and `database/*.db` are not staged):
   ```bash
   git status
   ```
3. **Stage and commit all project files:**
   ```bash
   git add .
   git commit -m "Complete Task 05: Production-Ready InternHub Capstone"
   ```
4. **Create a new public repository on GitHub:**
   - Go to [GitHub](https://github.com/new).
   - Enter repository name: `internship-board-backend`.
   - Select **Public** visibility.
   - Click **Create repository** (do not initialize with README since one already exists).
5. **Link your local repository and push:**
   ```bash
   git branch -M main
   git remote add origin https://github.com/<your-username>/internship-board-backend.git
   git push -u origin main
   ```
6. **Verify on GitHub:** Open your repository URL in a browser and confirm all source files and `README.md` are visible while `node_modules/` is excluded.

