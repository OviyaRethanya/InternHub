# Task 4 – Integration & Security Test Report

**Project:** InternHub – Internship Board (Frontend + Express + SQLite)  
**Test Date:** 2026-12-07  
**Environment:** Node.js `v26.14.0`, Express `4.21.2`, `better-sqlite3` `13.2.0`, `helmet` `8.3.0`, `express-rate-limit` `8.7.5`  

---

## 1. Automated Backend, Integration & Security Test Cases

All backend, validation, persistence, and security tests were executed against the live Express server (`http://localhost:5000`) backed by SQLite (`internship-board-backend/database/internships.db`).

| Test ID | Category | Test Case Description | Expected Result | Observed Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Health & Security Headers | `GET /api/health` verifies DB connection, Helmet headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, no `X-Powered-By`), and `RateLimit-*` headers | `200 OK` + Helmet & RateLimit headers present | `200`, `helmet=true`, `ratelimit=true` | **PASS** |
| **TC-02** | CORS Configuration | `GET /api/health` with allowed origin `http://localhost:5500` vs untrusted origin `https://untrusted.example` | Allowed origin receives `Access-Control-Allow-Origin`; untrusted origin is rejected | `allow=true`, `block=true` | **PASS** |
| **TC-03** | Internship Retrieval & Pagination | `GET /api/internships?page=1&limit=9` retrieves paginated seeded internships | `200 OK`, `9` items returned, `totalRecords = 12` | `200`, `items=9`, `total=12` | **PASS** |
| **TC-04** | Search & Filtering | `GET /api/internships?search=Frontend&domain=Web%20Development&location=Bengaluru` | `200 OK` with matching Bengaluru Web Development internship(s) | `200`, `matches=1` | **PASS** |
| **TC-05** | SQL Injection Resistance | `GET /api/internships?search=' OR 1=1 --` | Treated as literal search text via parameterized SQL (`200 OK`, `0` matches, no error) | `200`, `matches=0` | **PASS** |
| **TC-06** | Task 3 Regression (CRUD) | `POST /api/internships` → `PUT /api/internships/:id` → `DELETE /api/internships/:id` | `201 Created` → `200 OK` → `200 OK` | `201 -> 200 -> 200` | **PASS** |
| **TC-07** | Valid Application & Sanitization | `POST /api/applications` with `<script>Oviya</script> Rethanya`, uppercase email, valid phone/education/skills | `201 Created`, `<` and `>` stripped, email lowercased, saved to SQLite | `201`, `id=1`, `sanitized=true` | **PASS** |
| **TC-08** | Invalid Application Rejection | `POST /api/applications` with invalid email, short phone (`"123"`), empty name, and non-existent `internship_id: 99999` | `400`, `400`, `400`, `404` | `400, 400, 400, 404` | **PASS** |
| **TC-09** | Error Handling (No Info Leak) | `GET /api/nonexistent-endpoint` | `404 Not Found` JSON without stack trace or DB paths | `404`, `hasStack=false` | **PASS** |
| **TC-10** | Persistence Across Restart | Restart server and call `GET /api/applications?page=1&limit=10` | `200 OK` and previously submitted application exists | `200`, `found=true` | **PASS** |
| **TC-11** | Rate Limiting (`express-rate-limit`) | Send rapid burst of `POST /api/applications` requests exceeding the 15-request window | Blocked with `429 Too Many Requests` JSON response | `hit429=true`, `lastStatus=429` | **PASS** |

---

## 2. Frontend Static & Integration Verification

| Check ID | Check Description | Expected Result | Observed Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **FE-01** | JavaScript Syntax Validation (`node --check script.js`) | Zero syntax errors | Exit code `0` (no errors) | **PASS** |
| **FE-02** | HTML ↔ JS DOM ID Integrity | Every `document.getElementById(...)` in `script.js` exists in `int.html` | `Checked IDs: 28, Missing: []` | **PASS** |
| **FE-03** | Live Browser Automation Check (`http://localhost:5500/int.html`) | Connect to Chrome DevTools MCP | Blocked because Chrome remote debugging (`DevToolsActivePort`) was not active on host | **SKIPPED (Manual Verification Ready)** |

---

## 3. Manual Browser Verification Steps (Checklist)

To manually verify UI states in any browser once both servers are running:

1. **Loading & Success State:** Open `int.html` via Live Server (`http://localhost:5500/int.html`) while the backend is running on port `5000`. Verify the spinner briefly displays and `12 internship(s) found` loads with `Page 1 of 2`.
2. **Pagination:** Click **Next →** to load the remaining 3 internships (`Page 2 of 2`).
3. **Empty State:** Search for `"xyznonexistent"` and verify **No Internships Found** appears; click **Reset Search** to restore listings.
4. **Error & Retry State:** Stop the backend server (`Ctrl+C`), click **Try Again** or **Clear Filters**, and verify the **Something Went Wrong** alert appears; restart the backend and click **Try Again** to confirm recovery.
5. **Application Form Validation & Submission:** Click **Apply Now →** on any card, submit empty fields to verify inline red validation errors, then enter valid details and submit to confirm the green success message with the generated Reference ID.

