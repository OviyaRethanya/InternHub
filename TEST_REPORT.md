# Task 5 Capstone – Complete Test & Quality Assurance Report

**Project:** InternHub – Full-Stack Internship Board  
**Test Date:** 2026-12-08  
**Environment:** Node.js `v26.14.0`, Express `4.21.2`, `better-sqlite3` `13.2.0`, `helmet` `8.3.0`, `express-rate-limit` `8.7.5`  
**Automated Test Command:** `cd internship-board-backend && npm.cmd test` (`node tests/capstone.test.js`)  
**Current Summary:** `12/12` Automated Tests Passed · `0` Failed · `3` Manual Checks Pending (`MAN-01`, `MAN-02`, `MAN-03`)

---

## 1. Automated Functional, Security, Regression, Accessibility & Performance Tests

Executed against an isolated test Express server (`PORT=5059`) and isolated temporary SQLite database (`DB_PATH`) so the user's primary `database/internships.db` remains untouched.

| Test ID | Category | Test Case | Expected Result | Observed Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **REG-01** | Regression / Seed | Run `data/seed.js` twice on isolated DB | `12` inserted first run; `0` inserted (`12` skipped) second run | `12 inserted` then `0 inserted, 12 already existed` | **PASS** |
| **FUNC-01** | Functional / Health | `GET /api/health` | `200`, `status: UP`, `uptimeSeconds`, `internshipsCount: 12` | `200`, `latency=78.35ms` | **PASS** |
| **FUNC-02** | Functional / Static | `GET /`, `/style.css`, `/script.js` vs `/database/internships.db`, `/.env.example` | Frontend assets `200`; backend/DB/env files `404` | `root=200`, `db=404`, `env=404` | **PASS** |
| **FUNC-03** | Functional / Listings | `GET /api/internships` pagination (`page=1&limit=9`), search + domain + location filters, and invalid `page=0` | `9` items (`totalRecords=12`), filtered match `200`, invalid `400` | `page1=9`, `latency=2.7ms` | **PASS** |
| **REG-02** | Regression / CRUD | `POST` → `GET` → `PUT` → `DELETE` → `GET` on `/api/internships` | `201` → `200` → `200` → `200` → `404` | `201->200->200->200->404` | **PASS** |
| **SEC-01** | Security / Headers & CORS | Helmet headers (`X-Content-Type-Options`, `X-Frame-Options`, no `X-Powered-By`) & CORS allowlist | Allowed origin `http://localhost:5500` accepted; `https://evil.example` blocked | `helmet=true`, untrusted origin omitted | **PASS** |
| **SEC-02** | Security / Injection & Size | SQLi probe (`' OR 1=1 --`), malformed JSON, and `>50kb` JSON body | `200` with `0` matches, `400`, `413` | `sqli=0`, `badJson=400`, `oversized=413` | **PASS** |
| **FUNC-04** | Functional / Applications | `POST /api/applications` with `<script>` tag + uppercase email; invalid email (`400`) and non-existent internship (`404`) | `201` sanitized, `400`, `404` | `sanitized=true`, `latency=1.66ms` | **PASS** |
| **FUNC-05** | Functional / Persistence | Restart test server and query `GET /api/applications` | `200` and previously created application still exists | `persisted=true`, `latency=15.16ms` | **PASS** |
| **SEC-03** | Security / Rate Limit | Burst `POST /api/applications` exceeding 15-request window | Returns `429 Too Many Requests` | `429 enforced` | **PASS** |
| **A11Y-01** | Accessibility / Static | Form `<label for>`, `<img alt>`, `#anchor` links, `:focus-visible`, `.skip-link` | `0` missing labels, `0` missing alts, `0` broken anchors | `fields=9`, `imgs=1`, `anchors=9` | **PASS** |
| **PERF-01** | Performance / Assets & API | Frontend bundle `<100 KB`, zero `eval()`, max API latency `<200ms` | Total `<102,400B`, max API `<200ms` | `bundle=64,004B`, `maxApiLatency=78.35ms` | **PASS** |

---

## 2. Static Accessibility, Contrast, Performance & Dependency Audits

### Colour Contrast Audit (WCAG 2.1 AA Normal Text `>= 4.5:1`)
| Colour Pair | Measured Ratio | Result |
| :--- | :--- | :--- |
| `#0f172a` on `#ffffff` (Headings) | `17.85:1` | **PASS** |
| `#334155` on `#ffffff` (Body & Nav) | `10.35:1` | **PASS** |
| `#475569` on `#ffffff` (Muted text) | `7.58:1` | **PASS** |
| `#475569` on `#f7f9fc` (Page background) | `7.18:1` | **PASS** |
| `#ffffff` on `#2463eb` (Primary buttons) | `5.17:1` | **PASS** |
| `#1649bb` on `#ffffff` (Company/Links) | `7.76:1` | **PASS** |
| `#14532d` on `#e7f8ee` (Badges & Success) | `8.27:1` | **PASS** |
| `#b91c1c` on `#fef2f2` (Error alerts) | `5.91:1` | **PASS** |
| `#d6e0f0` on `#132544` (Footer text) | `11.47:1` | **PASS** |

### Frontend Bundle Size & Security Hygiene
- `int.html`: `17,825` bytes | `style.css`: `19,966` bytes | `script.js`: `26,213` bytes (**Total: `64,004` bytes / ~62.5 KB**)
- `node --check script.js`: **PASS** (`0` syntax errors)
- DOM ID integrity check (`int.html` vs `script.js`): **PASS** (`42` IDs checked, `0` missing)
- `script.js` `.innerHTML =` audit: All 8 occurrences only clear containers (`""`); dynamic values use `textContent` / `createTextNode`.
- `npm.cmd audit --omit=dev` (inside `internship-board-backend/`): **`found 0 vulnerabilities`** (**PASS**).
- `git status --ignored -s`: Confirmed `database/internships.db` (`-shm`, `-wal`) and `node_modules/` are ignored (**PASS**).

### API Latency Measurements (Local Automated Run)
- `GET /api/health`: `78.35 ms`
- `GET /api/internships?page=1&limit=9`: `2.7 ms`
- `POST /api/applications`: `1.66 ms`
- `GET /api/applications`: `15.16 ms`
- *(All endpoints responded well under the `200 ms` threshold; no slow endpoints detected.)*

---

## 3. Issues Discovered & How They Were Fixed

| # | Issue Observed | Resolution Applied |
| :--- | :--- | :--- |
| 1 | **Duplicated code block in `script.js` (Task 4):** Original file contained a second copy starting at line 453 causing `Identifier 'internships' has already been declared`. | Replaced with a single clean implementation wired to `fetch()`. |
| 2 | **Low contrast muted text (`#778197` on white ~3.8:1) & sticky navbar overlap on anchor jumps:** Failed WCAG AA normal text threshold and clipped headings under `.navbar`. | Updated muted/body tokens in `style.css` (`#475569` / `#334155`), added `scroll-margin-top: 84px`, `.skip-link`, `alt` SVG hero illustration, and Tab focus-trap in `#internshipModal`. |
| 3 | **Hardcoded `localhost:5000` API URL & static hero stats (`500+`, `100+`, `20+`):** Would break deployment and showed placeholder counts. | Updated `script.js` to detect same-origin `/api` automatically and compute live stats (`12` opportunities, `12` companies, `8` domains) from API data. |
| 4 | **Port `5000` collision when running tests alongside dev server (`EADDRINUSE`):** Test runner failed when dev server already occupied port `5000`. | Configured `tests/capstone.test.js` to use isolated port `5059` and an isolated temporary `DB_PATH` so tests run cleanly without stopping the user's server or modifying `database/internships.db`. |
| 5 | **PowerShell `npm.ps1` execution policy block:** Running `npm` directly threw `UnauthorizedAccess` in Windows PowerShell. | Documented `npm.cmd` usage in READMEs and verified all scripts with `npm.cmd`. |

---

## 4. Pending Manual Tests (Not Automated in Headless Environment)

Live Chrome DevTools MCP automation could not connect because Chrome remote debugging (`DevToolsActivePort`) was not active on the host machine. These interactive visual checks are **Pending Manual Verification** (not marked as passed):

| Check ID | Description | Status | How to Verify |
| :--- | :--- | :--- | :--- |
| **MAN-01** | Visual desktop (`1280px`), tablet (`768px`), and mobile (`375px`) layout inspection & screenshots | **PENDING** | Start server (`npm.cmd run dev`), open `http://localhost:5000/`, inspect in Chrome DevTools Device Toolbar (`Ctrl+Shift+M`), save screenshots in `screenshots/`. |
| **MAN-02** | End-to-end manual browser clicks (search typing, pagination, **Details** modal + `Escape`, **Apply Now** submit, stop backend → **Try Again** recovery) | **PENDING** | Follow the steps in [WALKTHROUGH.md](./WALKTHROUGH.md) with browser DevTools Console & Network tabs open. |
| **MAN-03** | Chrome Lighthouse Accessibility & Performance audit | **PENDING** | Run **DevTools → Lighthouse** on `http://localhost:5000/` (Desktop & Mobile). |
