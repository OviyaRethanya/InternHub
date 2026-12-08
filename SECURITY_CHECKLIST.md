# Task 5 – API & Application Security Checklist

Security verification checklist for the **InternHub Internship Board** Capstone project.

| # | Security Control | Implementation & Evidence | Status |
| :--- | :--- | :--- | :--- |
| 1 | **Secure HTTP Headers (`helmet`)** | Enabled `helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })` in `internship-board-backend/middleware/security.js`. Verified `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, CSP (`script-src 'self'`), and `X-Powered-By` hidden (`SEC-01`). | Verified |
| 2 | **API Rate Limiting (`express-rate-limit`)** | Applied `apiLimiter` (`100` req / 15 min) to `/api/*` and `applicationLimiter` (`15` req / 15 min) to `POST /api/applications`, with `trust proxy` support for production reverse proxies. Verified `429` enforcement (`SEC-03`). | Verified |
| 3 | **Configured CORS Allowlist** | Configured explicit local development origins + `ALLOWED_ORIGINS` env variable in `middleware/security.js`. Verified allowed origin returns `Access-Control-Allow-Origin` and untrusted origins are omitted (`SEC-01`). | Verified |
| 4 | **Parameterized SQL Queries** | All queries in `internshipController.js`, `applicationController.js`, and `seed.js` use bound `?` parameters via `better-sqlite3` prepared statements and escaped `LIKE` wildcards. Verified SQLi payload returns `0` matches safely (`SEC-02`). | Verified |
| 5 | **Server-Side Input Validation & Sanitization** | `middleware/sanitize.js`, `validateInternship.js`, and `validateApplication.js` strip ASCII control chars and `<`/`>` tags, enforce email/phone/stipend/ID formats, and `express.json({ limit: '50kb' })` rejects oversized payloads with `413` (`SEC-02`, `FUNC-04`). | Verified |
| 6 | **XSS-Safe DOM Rendering** | Audited `script.js`: all `.innerHTML =` calls only clear containers (`""`); dynamic internship and application content renders via `textContent` / `createTextNode`. | Verified |
| 7 | **Static File Isolation** | `server.js` explicitly routes only `/`, `/int.html`, `/index.html`, `/style.css`, and `/script.js`. Verified `/database/internships.db` and `/.env.example` return `404` (`FUNC-02`). | Verified |
| 8 | **Secrets, Env & Dependency Hygiene** | `.gitignore` (root + backend) excludes `.env`, `*.db`, and `node_modules/`; `.env.example` contains only safe defaults; `npm.cmd audit --omit=dev` reported `0 vulnerabilities`; `errorHandler.js` never returns stack traces or DB paths. | Verified |
