# Task 4 – API & Application Security Checklist

A concise security verification checklist for the integrated **InternHub Internship Board** application.

| # | Security Control | Implementation Details | Status |
| :--- | :--- | :--- | :--- |
| 1 | **Secure HTTP Headers (`helmet`)** | Enabled `helmet()` in `internship-board-backend/middleware/security.js` to set `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, and hide `X-Powered-By`. | Implemented & Verified |
| 2 | **API Rate Limiting (`express-rate-limit`)** | Applied `apiLimiter` (`100` req / 15 min) to `/api/*` and stricter `applicationLimiter` (`15` submissions / 15 min) to `POST /api/applications`, returning `429` with standard `RateLimit-*` headers. | Implemented & Verified |
| 3 | **Configured CORS Allowlist** | Replaced open wildcard CORS with an explicit local development allowlist (`localhost` / `127.0.0.1` ports `5500`, `5501`, `3000`, `5173`, `8080`, `5000`, `file://` `null`, and `ALLOWED_ORIGINS` env var). Untrusted origins receive no `Access-Control-Allow-Origin` header. | Implemented & Verified |
| 4 | **Parameterized SQL Queries** | Every `SELECT`, `INSERT`, `UPDATE`, and `DELETE` query in `internshipController.js`, `applicationController.js`, and `seed.js` uses `?` bound parameters via `better-sqlite3` prepared statements, plus escaped `LIKE` wildcards. | Implemented & Verified |
| 5 | **Server-Side Input Validation & Sanitization** | Added `middleware/sanitize.js`, `middleware/validateInternship.js`, and `middleware/validateApplication.js` to trim text, strip ASCII control characters and `<`/`>` angle brackets, enforce email/phone/ID/stipend formats, and cap JSON body size at `50kb`. | Implemented & Verified |
| 6 | **Client-Side Validation & XSS-Safe DOM Rendering** | Added client-side field validation in `script.js` and rendered all API-returned card/dropdown strings via `textContent` instead of raw `innerHTML` interpolation. | Implemented & Verified |
| 7 | **Database Integrity Constraints** | Enabled `PRAGMA foreign_keys = ON` in `database/db.js`, `CHECK (stipend >= 0)` on `internships`, and `FOREIGN KEY (internship_id) REFERENCES internships(id) ON DELETE CASCADE` on `applications`. | Implemented & Verified |
| 8 | **No Sensitive Data Exposure** | Centralized `errorHandler.js` logs errors server-side only and never returns stack traces, SQLite file paths, SQL statements, or environment variables to clients. `.gitignore` excludes `.env`, `*.db`, and `node_modules/`. | Implemented & Verified |

