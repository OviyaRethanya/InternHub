# InternHub – 3 to 5 Minute Project Walkthrough Script

Use this structured demonstration script to record your **Task 5 Capstone walkthrough video**.

**Target Duration:** ~4 minutes (`3:30` – `4:45`)  
**Preparation Before Recording:**
1. Open terminal in `internship-board-backend/`.
2. Run `npm.cmd run seed` (verify `12` internships exist).
3. Start the backend server: `npm.cmd run dev` (listening on `http://localhost:5000`).
4. Open `http://localhost:5000/` in your browser (with DevTools ready) and open **Postman** with `internship-board-api.postman_collection.json` imported.

---

## Scene-by-Scene Demonstration Script

### Scene 1: Project Introduction & Folder Structure (`0:00 – 0:40`)
- **Screen:** VS Code Explorer showing root (`int.html`, `style.css`, `script.js`, `README.md`, `TEST_REPORT.md`, `SECURITY_CHECKLIST.md`) and `internship-board-backend/` (`server.js`, `database/`, `routes/`, `controllers/`, `middleware/`, `data/`).
- **Narration:**
  > "Hello, this is my Internship Board Capstone project, **InternHub**. It integrates a responsive HTML, CSS, and JavaScript frontend with a secure Node.js, Express, and SQLite (`better-sqlite3`) backend. Here is the modular backend structure separating routes, controllers, database initialization, and security/validation middleware."

### Scene 2: Database, Logging & Health Check (`0:40 – 1:25`)
- **Screen:** Terminal showing `npm.cmd run seed` and `npm.cmd run dev` startup banner, then open `http://localhost:5000/api/health` in browser or Postman.
- **Narration:**
  > "On startup, `database/db.js` initializes SQLite in WAL mode with foreign key constraints for the `internships` and `applications` tables. Running `npm run seed` idempotently loads 12 sample internships across 8 domains. Calling `/api/health` confirms database connectivity, uptime, and live table counts, while `requestLogger.js` logs every request and response time in the terminal."

### Scene 3: Live Frontend Integration, Filters & Accessibility (`1:25 – 2:25`)
- **Screen:** Browser at `http://localhost:5000/` with DevTools Console/Network open.
  1. Show live hero stats (`12` opportunities, `12` companies, `8` domains) and `9` rendered cards on Page 1.
  2. Filter by **Domain** (`Web Development`) or search (`Python`), then click **Clear Filters**.
  3. Search `"xyznonexistent"` to demonstrate the **Empty State**, then click **Reset Search**.
  4. Click **Details** on a card to show the accessible quick-view modal, and press `Escape` to close it.
  5. Toggle DevTools Mobile View (`375px`) to show responsive single-column cards, stacked hero badge, and zero horizontal overflow.
- **Narration:**
  > "The frontend fetches live data from `/api/internships` with loading, empty, error, and pagination states. All card content is rendered safely using `textContent` to prevent XSS. Pressing Tab shows the skip link and high-contrast focus outlines, and switching to 375px mobile width adapts the grid, navigation, and modals cleanly."

### Scene 4: Internship Application Form & Validation (`2:25 – 3:15`)
- **Screen:** Browser Application Form (`#apply`) + terminal logs.
  1. Click **Apply Now →** on a card to auto-select it in `#internshipSelect`.
  2. Submit once with empty/invalid fields to show client-side inline validation and auto-focus.
  3. Enter valid applicant details (name, email, phone, education, skills) and click **Submit Application →**.
  4. Show the green confirmation banner with the generated Reference ID, and show `GET http://localhost:5000/api/applications` in Postman confirming persistence in SQLite.
- **Narration:**
  > "Clicking Apply Now pre-selects the internship and scrolls to the application form. Both client-side and server-side validation reject invalid emails, short phone numbers, or empty fields. A valid submission persists in the SQLite `applications` table via a parameterized query and logs the application ID cleanly without logging personal data."

### Scene 5: API Security & Error Handling (`3:15 – 4:00`)
- **Screen:** Postman + Terminal.
  1. Show `GET /api/health` response headers in Postman: Helmet headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, no `X-Powered-By`) and `RateLimit-*` headers.
  2. Briefly demonstrate an invalid request (`GET /api/internships/99999` → `404`, or `POST /api/applications` with invalid email → `400`) showing clean JSON errors with no stack trace.
  3. Show error recovery: stop the backend briefly, click **Try Again** on the frontend to show the friendly error banner, restart the backend, and click **Try Again** to recover.
- **Narration:**
  > "For production readiness, the API uses Helmet security headers, a configured CORS allowlist, input sanitization, `50kb` body limits, and `express-rate-limit` to protect endpoints from abuse. Centralized error handling prevents leaking stack traces or database details, and the UI handles backend outages gracefully with one-click retry."

### Scene 6: Closing Summary (`4:00 – 4:20`)
- **Screen:** Root `README.md`, `TEST_REPORT.md`, and `SECURITY_CHECKLIST.md`.
- **Narration:**
  > "All documentation, environment templates (`.env.example`), security checklists, and test reports are included in the repository. Thank you for watching!"

---

## Recording & Submission Checklist

- [ ] Resolution set to `1080p` (`1920x1080`) with readable terminal/browser font size (`14px+`).
- [ ] No real passwords, `.env` secrets, or personal credentials visible on screen.
- [ ] Audio is clear and matches each demonstrated action.
- [ ] Video length is between **3 and 5 minutes**.
- [ ] Screenshots saved in a `screenshots/` folder (optional evidence before pushing) and `.env` / `*.db` verified ignored via `git status`.

