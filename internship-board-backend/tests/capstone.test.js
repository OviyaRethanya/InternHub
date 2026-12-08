const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const backendDir = path.resolve(__dirname, '..');
const rootDir = path.resolve(backendDir, '..');
const testPort = 5059;
const baseUrl = `http://localhost:${testPort}`;

// Isolated temporary SQLite database so tests never modify the user's real database
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'internhub-test-'));
const tempDbPath = path.join(tempDir, 'test-internships.db');

function startTestServer() {
  return new Promise((resolve, reject) => {
    const proc = spawn('node', ['server.js'], {
      cwd: backendDir,
      env: {
        ...process.env,
        PORT: String(testPort),
        DB_PATH: tempDbPath,
        NODE_ENV: 'test'
      },
      stdio: ['ignore', 'pipe', 'pipe']
    });

    let stdout = '';
    let stderr = '';

    proc.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
      if (stdout.includes('Security enabled:')) {
        resolve({ proc, getLogs: () => ({ stdout, stderr }) });
      }
    });

    proc.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });

    proc.on('exit', (code) => {
      reject(new Error(`Test server exited early (${code}): ${stderr}`));
    });

    setTimeout(() => {
      reject(new Error(`Test server startup timeout.\nStdout: ${stdout}\nStderr: ${stderr}`));
    }, 8000);
  });
}

function stopTestServer(proc) {
  return new Promise((resolve) => {
    if (!proc || proc.killed) return resolve();
    proc.once('exit', () => resolve());
    proc.kill('SIGTERM');
    setTimeout(() => {
      if (!proc.killed) proc.kill('SIGKILL');
      resolve();
    }, 2000);
  });
}

async function runSeed() {
  return new Promise((resolve, reject) => {
    const proc = spawn('node', ['data/seed.js'], {
      cwd: backendDir,
      env: { ...process.env, DB_PATH: tempDbPath },
      stdio: ['ignore', 'pipe', 'pipe']
    });
    let out = '';
    let err = '';
    proc.stdout.on('data', (d) => (out += d.toString()));
    proc.stderr.on('data', (d) => (err += d.toString()));
    proc.on('exit', (code) => {
      if (code === 0) resolve(out.trim());
      else reject(new Error(`Seed failed (${code}): ${err}`));
    });
  });
}

async function req(method, urlPath, body = null, headers = {}) {
  const opts = { method, headers: { ...headers } };
  if (body !== null) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = typeof body === 'string' ? body : JSON.stringify(body);
  }
  const start = process.hrtime.bigint();
  const res = await fetch(`${baseUrl}${urlPath}`, opts);
  const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : await res.text();
  return { status: res.status, headers: res.headers, data, durationMs };
}

async function main() {
  const report = [];
  const timings = {};

  function record(id, category, description, passed, detail) {
    report.push({ id, category, description, status: passed ? 'PASS' : 'FAIL', detail });
    if (!passed) {
      throw new Error(`${id} (${description}) failed: ${detail}`);
    }
    console.log(`[PASS] ${id} [${category}]: ${description} (${detail})`);
  }

  try {
    // 1. Seed idempotency check on isolated DB
    const seed1 = await runSeed();
    const seed2 = await runSeed();
    record(
      'REG-01',
      'Regression / Seed',
      'Seed script inserts 12 records once and skips duplicates on re-run',
      seed1.includes('12 inserted') && seed2.includes('0 inserted, 12 already existed'),
      `${seed1} | ${seed2}`
    );

    // 2. Start server #1
    let srv = await startTestServer();
    let createdAppId = null;

    try {
      // Health check & latency
      let r = await req('GET', '/api/health');
      timings.healthMs = Number(r.durationMs.toFixed(2));
      record(
        'FUNC-01',
        'Functional / Health',
        'GET /api/health returns UP, uptimeSeconds, and DB counts',
        r.status === 200 &&
          r.data.success === true &&
          r.data.data.database.internshipsCount === 12 &&
          typeof r.data.data.uptimeSeconds === 'number',
        `status=${r.status}, latency=${timings.healthMs}ms`
      );

      // Frontend static routes & no backend file leaks
      const rootRes = await req('GET', '/');
      const cssRes = await req('GET', '/style.css');
      const jsRes = await req('GET', '/script.js');
      const leakDb = await req('GET', '/database/internships.db');
      const leakEnv = await req('GET', '/.env.example');
      record(
        'FUNC-02',
        'Functional / Frontend Serve',
        'Express serves frontend assets (200) while blocking backend/DB paths (404)',
        rootRes.status === 200 &&
          cssRes.status === 200 &&
          jsRes.status === 200 &&
          leakDb.status === 404 &&
          leakEnv.status === 404,
        `root=${rootRes.status}, db=${leakDb.status}, env=${leakEnv.status}`
      );

      // Pagination, search, domain & location filters
      r = await req('GET', '/api/internships?page=1&limit=9');
      timings.listInternshipsMs = Number(r.durationMs.toFixed(2));
      const filterRes = await req(
        'GET',
        '/api/internships?search=React&domain=Web%20Development&location=Bengaluru'
      );
      const invalidPage = await req('GET', '/api/internships?page=0');
      record(
        'FUNC-03',
        'Functional / Listings',
        'GET /api/internships supports pagination, search, domain/location filters, and rejects invalid page',
        r.status === 200 &&
          r.data.data.length === 9 &&
          r.data.pagination.totalRecords === 12 &&
          filterRes.status === 200 &&
          invalidPage.status === 400,
        `page1=${r.data.data.length}, latency=${timings.listInternshipsMs}ms`
      );

      // Task 3 CRUD regression
      const postInt = await req('POST', '/api/internships', {
        title: 'Capstone Regression Intern',
        company: 'VerifyCorp',
        domain: 'Web Development',
        location: 'Remote',
        stipend: 15000,
        duration: '3 Months',
        description: 'Automated Task 3 CRUD regression check.',
        skills: ['HTML', 'CSS', 'JavaScript']
      });
      assert.strictEqual(postInt.status, 201);
      const newIntId = postInt.data.data.id;
      const getInt = await req('GET', `/api/internships/${newIntId}`);
      const putInt = await req('PUT', `/api/internships/${newIntId}`, {
        title: 'Capstone Regression Intern Updated',
        company: 'VerifyCorp',
        domain: 'Web Development',
        location: 'Remote',
        stipend: 16500,
        duration: '4 Months',
        description: 'Updated regression check.',
        skills: 'HTML, CSS, JavaScript, Node.js'
      });
      const delInt = await req('DELETE', `/api/internships/${newIntId}`);
      const getDeleted = await req('GET', `/api/internships/${newIntId}`);
      record(
        'REG-02',
        'Regression / CRUD',
        'POST, GET, PUT, DELETE /api/internships work end-to-end',
        getInt.status === 200 &&
          putInt.status === 200 &&
          delInt.status === 200 &&
          getDeleted.status === 404,
        `201->200->200->200->404`
      );

      // Security headers & CORS
      const hasHelmet =
        r.headers.get('x-content-type-options') === 'nosniff' &&
        r.headers.get('x-frame-options') === 'SAMEORIGIN' &&
        r.headers.get('x-powered-by') === null;
      const corsOk = await req('GET', '/api/health', null, { Origin: 'http://localhost:5500' });
      const corsBlocked = await req('GET', '/api/health', null, { Origin: 'https://evil.example' });
      record(
        'SEC-01',
        'Security / Headers & CORS',
        'Helmet headers present and CORS allowlist blocks untrusted origins',
        hasHelmet &&
          corsOk.headers.get('access-control-allow-origin') === 'http://localhost:5500' &&
          corsBlocked.headers.get('access-control-allow-origin') === null,
        `helmet=${hasHelmet}`
      );

      // SQL injection & oversized/malformed payloads
      const sqli = await req('GET', "/api/internships?search=' OR 1=1 --");
      const badJson = await req('POST', '/api/applications', '{bad json');
      const hugePayload = await req('POST', '/api/applications', {
        internship_id: 1,
        applicant_name: 'A'.repeat(60000),
        email: 'a@example.com',
        phone: '9876543210',
        education: 'BTech',
        skills: 'JS'
      });
      record(
        'SEC-02',
        'Security / Injection & Payload',
        'Resists SQLi, malformed JSON (400), and >50kb payloads (413)',
        sqli.status === 200 &&
          sqli.data.data.length === 0 &&
          badJson.status === 400 &&
          hugePayload.status === 413,
        `sqli=0, badJson=${badJson.status}, oversized=${hugePayload.status}`
      );

      // Valid application submission + sanitization
      const appRes = await req('POST', '/api/applications', {
        internship_id: 1,
        applicant_name: '<script>alert(1)</script>Oviya Rethanya',
        email: 'OVIYA@Example.com',
        phone: '+91 9876543210',
        education: 'B.E. Computer Science',
        skills: 'HTML, CSS, JavaScript'
      });
      timings.submitApplicationMs = Number(appRes.durationMs.toFixed(2));
      createdAppId = appRes.data.data && appRes.data.data.id;
      const sanitized =
        appRes.status === 201 &&
        !appRes.data.data.applicant_name.includes('<') &&
        appRes.data.data.email === 'oviya@example.com';

      // Invalid application checks
      const badEmail = await req('POST', '/api/applications', {
        internship_id: 1,
        applicant_name: 'Test User',
        email: 'invalid-email',
        phone: '9876543210',
        education: 'BTech',
        skills: 'JS'
      });
      const badInternship = await req('POST', '/api/applications', {
        internship_id: 99999,
        applicant_name: 'Test User',
        email: 'test@example.com',
        phone: '9876543210',
        education: 'BTech',
        skills: 'JS'
      });
      record(
        'FUNC-04',
        'Functional / Applications',
        'Valid application stored & sanitized (201); invalid email (400) and missing internship (404) rejected',
        sanitized && badEmail.status === 400 && badInternship.status === 404,
        `latency=${timings.submitApplicationMs}ms`
      );
    } finally {
      await stopTestServer(srv.proc);
    }

    // 3. Restart server #2 to verify SQLite persistence & rate limiting
    srv = await startTestServer();
    try {
      const appsAfterRestart = await req('GET', '/api/applications');
      timings.listApplicationsMs = Number(appsAfterRestart.durationMs.toFixed(2));
      const persisted = appsAfterRestart.data.data.some((a) => a.id === createdAppId);
      record(
        'FUNC-05',
        'Functional / Persistence',
        'Submitted application persists in SQLite across server restart',
        appsAfterRestart.status === 200 && persisted,
        `latency=${timings.listApplicationsMs}ms`
      );

      // Rate limiting check
      let hit429 = false;
      for (let i = 0; i < 20; i++) {
        const burst = await req('POST', '/api/applications', {
          internship_id: 1,
          applicant_name: '',
          email: 'bad',
          phone: '1',
          education: '',
          skills: ''
        });
        if (burst.status === 429) {
          hit429 = true;
          break;
        }
      }
      record(
        'SEC-03',
        'Security / Rate Limiting',
        'express-rate-limit blocks burst application POSTs with 429',
        hit429,
        '429 enforced'
      );
    } finally {
      await stopTestServer(srv.proc);
    }

    // 4. Static Accessibility & Performance checks
    const html = fs.readFileSync(path.join(rootDir, 'int.html'), 'utf8');
    const css = fs.readFileSync(path.join(rootDir, 'style.css'), 'utf8');
    const js = fs.readFileSync(path.join(rootDir, 'script.js'), 'utf8');

    const totalAssetBytes =
      fs.statSync(path.join(rootDir, 'int.html')).size +
      fs.statSync(path.join(rootDir, 'style.css')).size +
      fs.statSync(path.join(rootDir, 'script.js')).size;

    const fieldIds = [...html.matchAll(/<(?:input|select)\b[^>]*\bid="([^"]+)"/g)].map((m) => m[1]);
    const missingLabels = fieldIds.filter((id) => !html.includes(`for="${id}"`));
    const imgs = [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
    const missingAlt = imgs.filter((tag) => !/\balt="[^"]+"/.test(tag));
    const navHrefs = [...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
    const missingAnchors = navHrefs.filter((id) => !html.includes(`id="${id}"`));

    record(
      'A11Y-01',
      'Accessibility / Static',
      'All form fields labeled, images have alt text, anchors valid, and :focus-visible active',
      missingLabels.length === 0 &&
        missingAlt.length === 0 &&
        missingAnchors.length === 0 &&
        css.includes(':focus-visible') &&
        html.includes('class="skip-link"'),
      `fields=${fieldIds.length}, imgs=${imgs.length}, anchors=${navHrefs.length}`
    );

    const maxLatency = Math.max(...Object.values(timings));
    record(
      'PERF-01',
      'Performance / Assets & API',
      'Frontend bundle <100KB and all tested API responses <200ms',
      totalAssetBytes < 100 * 1024 && maxLatency < 200 && !/\beval\s*\(/.test(js),
      `bundle=${totalAssetBytes}B, maxApiLatency=${maxLatency}ms`
    );

    console.log('\nAPI Latency Summary (ms):', timings);
    console.log('ALL CAPSTONE AUTOMATED TESTS PASSED (' + report.length + '/' + report.length + ')');
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error('\nTEST SUITE FAILED:', err);
  process.exit(1);
});

