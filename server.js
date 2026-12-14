const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");

const { calculateAttendance } = require("./lib/calculator");
const { validateAttendance } = require("./lib/validate");
const {
  initializeHistory,
  getHistory,
  addHistory,
  clearHistory
} = require("./lib/storage");
const {
  HttpError,
  sendHtml,
  sendJson,
  readBody,
  escapeHtml
} = require("./lib/http-utils");

const PORT = Number(process.env.PORT || 3000);
const STUDENT_NAME = "Akzhigit";
const STUDENT_ID = "252301";
const publicDirectory = path.join(__dirname, "public");

function footerHtml() {
  return `<footer class="site-footer"><span>${escapeHtml(STUDENT_NAME)} · Student ID: ${escapeHtml(STUDENT_ID)}</span><span>Variant 20</span></footer>`;
}

function pageHtml(title, content) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <header class="site-header">
    <a class="brand" href="/">Attendance</a>
    <nav aria-label="Main navigation">
      <a href="/">Calculator</a>
      <a href="/history">History</a>
      <a href="/about">About</a>
    </nav>
  </header>
  <main class="container">${content}</main>
  ${footerHtml()}
</body>
</html>`;
}

async function homeHandler(req, res) {
  const filePath = path.join(publicDirectory, "index.html");
  let html = await fs.readFile(filePath, "utf8");

  html = html
    .replaceAll("{{STUDENT_NAME}}", escapeHtml(STUDENT_NAME))
    .replaceAll("{{STUDENT_ID}}", escapeHtml(STUDENT_ID));

  sendHtml(res, 200, html);
}

async function styleHandler(req, res) {
  const css = await fs.readFile(path.join(publicDirectory, "style.css"), "utf8");
  res.writeHead(200, { "Content-Type": "text/css; charset=utf-8" });
  res.end(css);
}

function statusLabel(status) {
  if (status === "eligible") return "Eligible";
  if (status === "at risk") return "At risk";
  return "Not eligible";
}

function statusClass(status) {
  if (status === "eligible") return "status-eligible";
  if (status === "at risk") return "status-at-risk";
  return "status-not-eligible";
}

function formatDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return escapeHtml(value);
  }

  return escapeHtml(
    date.toLocaleString("en-GB", {
      dateStyle: "medium",
      timeStyle: "short"
    })
  );
}

function renderHistoryRows(history) {
  if (history.length === 0) {
    return '<p class="empty-state">No calculations yet.</p>';
  }

  return `<table class="history-table">
    <thead>
      <tr>
        <th>Date</th>
        <th>Attendance</th>
        <th>Status</th>
      </tr>
    </thead>
    <tbody>
      ${history.map((record) => `
        <tr>
          <td>${formatDate(record.createdAt)}</td>
          <td>${Number(record.result.attendancePercentage).toFixed(2)}%</td>
          <td class="${statusClass(record.result.status)}">${escapeHtml(statusLabel(record.result.status))}</td>
        </tr>
      `).join("")}
    </tbody>
  </table>`;
}

function resultPage(record) {
  const result = record.result;
  const input = record.input;

  const content = `
    <h1>Attendance result</h1>
    <p class="result-number">${result.attendancePercentage.toFixed(2)}%</p>
    <p class="result-status">
      Status:
      <strong class="${statusClass(result.status)}">${escapeHtml(statusLabel(result.status))}</strong>
    </p>
    <dl class="details">
      <div><dt>Total sessions</dt><dd>${input.totalSessions}</dd></div>
      <div><dt>Attended sessions</dt><dd>${input.attendedSessions}</dd></div>
      <div><dt>Excused absences</dt><dd>${input.excusedAbsences}</dd></div>
      <div><dt>Sessions you can still miss</dt><dd>${result.moreSessionsCanMiss}</dd></div>
    </dl>
    <div class="actions">
      <a href="/">Calculate again</a>
      <a href="/history">History</a>
    </div>
  `;

  return pageHtml("Attendance result", content);
}

function validationPage(rawValues, errors) {
  const errorItems = Object.values(errors)
    .map((message) => `<li>${escapeHtml(message)}</li>`)
    .join("");

  const content = `
    <h1>Check your entries</h1>
    <ul class="error-list">${errorItems}</ul>

    <form action="/calculate" method="POST">
      <div class="form-field">
        <label for="totalSessions">Total sessions</label>
        <input id="totalSessions" name="totalSessions" type="number" min="1" step="1" required value="${escapeHtml(rawValues.totalSessions)}">
      </div>

      <div class="form-field">
        <label for="attendedSessions">Attended sessions</label>
        <input id="attendedSessions" name="attendedSessions" type="number" min="0" step="1" required value="${escapeHtml(rawValues.attendedSessions)}">
      </div>

      <div class="form-field">
        <label for="excusedAbsences">Excused absences</label>
        <input id="excusedAbsences" name="excusedAbsences" type="number" min="0" step="1" required value="${escapeHtml(rawValues.excusedAbsences)}">
      </div>

      <button class="button" type="submit">Try again</button>
    </form>

    <div class="actions">
      <a href="/">Back to calculator</a>
    </div>
  `;

  return pageHtml("Check your entries", content);
}

async function calculateFormHandler(req, res) {
  const contentType = String(req.headers["content-type"] || "")
    .split(";")[0]
    .trim()
    .toLowerCase();

  if (contentType !== "application/x-www-form-urlencoded") {
    sendHtml(
      res,
      400,
      pageHtml(
        "Invalid request",
        '<h1>Invalid request</h1><p class="page-text">Open the calculator and try again.</p><a href="/">Back to calculator</a>'
      )
    );
    return;
  }

  const body = await readBody(req, 10 * 1024);
  const params = new URLSearchParams(body);

  const rawValues = {
    totalSessions: params.get("totalSessions") ?? "",
    attendedSessions: params.get("attendedSessions") ?? "",
    excusedAbsences: params.get("excusedAbsences") ?? ""
  };

  const validation = validateAttendance(rawValues);

  if (!validation.ok) {
    sendHtml(res, 400, validationPage(rawValues, validation.errors));
    return;
  }

  const result = calculateAttendance(validation.values);
  const record = await addHistory(validation.values, result);

  sendHtml(res, 200, resultPage(record));
}

async function apiCalculateHandler(req, res, url) {
  const rawValues = {
    totalSessions: url.searchParams.get("totalSessions"),
    attendedSessions: url.searchParams.get("attendedSessions"),
    excusedAbsences: url.searchParams.get("excusedAbsences")
  };

  const validation = validateAttendance(rawValues);

  if (!validation.ok) {
    sendJson(res, 400, {
      error: "ValidationError",
      details: validation.errors
    });
    return;
  }

  const result = calculateAttendance(validation.values);
  await addHistory(validation.values, result);

  sendJson(res, 200, {
    input: validation.values,
    result,
    calculatedAt: new Date().toISOString()
  });
}

async function apiHistoryHandler(req, res, url) {
  const rawLimit = url.searchParams.get("limit");
  let limit = 20;

  if (rawLimit !== null) {
    if (!/^\d+$/.test(rawLimit.trim())) {
      sendJson(res, 400, {
        error: "ValidationError",
        details: {
          limit: "Limit must be an integer from 1 to 100"
        }
      });
      return;
    }

    limit = Number(rawLimit);

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      sendJson(res, 400, {
        error: "ValidationError",
        details: {
          limit: "Limit must be an integer from 1 to 100"
        }
      });
      return;
    }
  }

  const history = await getHistory(limit);
  sendJson(res, 200, history);
}

async function deleteHistoryHandler(req, res) {
  await clearHistory();
  res.writeHead(204);
  res.end();
}

async function aboutHandler(req, res) {
  const content = `
    <h1>About</h1>
    <p class="page-text">Web Technologies 2 · Assignment 1</p>
    <dl class="details">
      <div><dt>Project</dt><dd>Student Clubs and Attendance</dd></div>
      <div><dt>Variant</dt><dd>20</dd></div>
      <div><dt>Student</dt><dd>${escapeHtml(STUDENT_NAME)}</dd></div>
      <div><dt>Student ID</dt><dd>${escapeHtml(STUDENT_ID)}</dd></div>
    </dl>
    <div class="actions">
      <a href="/">Back to calculator</a>
    </div>
  `;

  sendHtml(res, 200, pageHtml("About", content));
}

async function historyPageHandler(req, res) {
  const history = await getHistory(10);

  const content = `
    <h1>History</h1>
    ${renderHistoryRows(history)}
    <div class="actions">
      <a href="/">Back to calculator</a>
      <a href="/api/history?limit=10">JSON</a>
      <a href="/api/history.csv">CSV</a>
    </div>
  `;

  sendHtml(res, 200, pageHtml("History", content));
}

function csvCell(value) {
  const text = String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
}

async function csvHistoryHandler(req, res) {
  const history = await getHistory(100);

  const rows = [[
    "id",
    "totalSessions",
    "attendedSessions",
    "excusedAbsences",
    "attendancePercentage",
    "status",
    "moreSessionsCanMiss",
    "createdAt"
  ]];

  for (const record of history) {
    rows.push([
      record.id,
      record.input.totalSessions,
      record.input.attendedSessions,
      record.input.excusedAbsences,
      record.result.attendancePercentage,
      record.result.status,
      record.result.moreSessionsCanMiss,
      record.createdAt
    ]);
  }

  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");

  res.writeHead(200, {
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": 'attachment; filename="history.csv"'
  });

  res.end(csv);
}

const routes = new Map([
  ["GET /", homeHandler],
  ["GET /style.css", styleHandler],
  ["POST /calculate", calculateFormHandler],
  ["GET /api/calculate", apiCalculateHandler],
  ["GET /api/history", apiHistoryHandler],
  ["DELETE /api/history", deleteHistoryHandler],
  ["GET /about", aboutHandler],
  ["GET /history", historyPageHandler],
  ["GET /api/history.csv", csvHistoryHandler]
]);

const allowedMethods = new Map();

for (const routeKey of routes.keys()) {
  const [method, routePath] = routeKey.split(" ");

  if (!allowedMethods.has(routePath)) {
    allowedMethods.set(routePath, new Set());
  }

  allowedMethods.get(routePath).add(method);
}

function logRequest(req, res, startedAt) {
  res.on("finish", () => {
    const elapsedMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
    const timestamp = new Date().toISOString();
    const url = new URL(req.url, "http://localhost");

    console.log(
      `${timestamp} ${req.method} ${url.pathname} ${res.statusCode} ${elapsedMs.toFixed(1)}ms`
    );
  });
}

async function handleRequest(req, res) {
  const startedAt = process.hrtime.bigint();
  logRequest(req, res, startedAt);

  const url = new URL(req.url, "http://localhost");
  const routeKey = `${req.method} ${url.pathname}`;
  const handler = routes.get(routeKey);

  if (!handler) {
    const methods = allowedMethods.get(url.pathname);

    if (methods) {
      const allow = Array.from(methods).sort().join(", ");

      if (url.pathname.startsWith("/api/")) {
        sendJson(
          res,
          405,
          {
            error: "MethodNotAllowed",
            message: `Use one of these methods: ${allow}`
          },
          { Allow: allow }
        );
      } else {
        sendHtml(
          res,
          405,
          pageHtml(
            "Method not allowed",
            `<h1>Method not allowed</h1><p class="page-text">Use ${escapeHtml(allow)} for this page.</p><a href="/">Back to calculator</a>`
          ),
          { Allow: allow }
        );
      }

      return;
    }

    if (url.pathname.startsWith("/api/")) {
      sendJson(res, 404, {
        error: "NotFound",
        message: "API route not found"
      });
    } else {
      sendHtml(
        res,
        404,
        pageHtml(
          "Page not found",
          '<h1>Page not found</h1><p class="page-text">This page does not exist.</p><a href="/">Back to calculator</a>'
        )
      );
    }

    return;
  }

  try {
    if (handler === apiCalculateHandler || handler === apiHistoryHandler) {
      await handler(req, res, url);
    } else {
      await handler(req, res);
    }
  } catch (error) {
    console.error(error);

    if (res.headersSent) {
      if (!res.writableEnded) {
        res.end();
      }
      return;
    }

    if (error instanceof HttpError && error.statusCode === 413) {
      sendHtml(
        res,
        413,
        pageHtml(
          "Request too large",
          '<h1>Request too large</h1><p class="page-text">The form is limited to 10 KB.</p><a href="/">Back to calculator</a>'
        )
      );
      return;
    }

    if (url.pathname.startsWith("/api/")) {
      sendJson(res, 500, {
        error: "InternalServerError",
        message: "Please try again later."
      });
    } else {
      sendHtml(
        res,
        500,
        pageHtml(
          "Server error",
          '<h1>Server error</h1><p class="page-text">Please try again later.</p><a href="/">Back to calculator</a>'
        )
      );
    }
  }
}

async function startServer() {
  await initializeHistory();

  const server = http.createServer(handleRequest);

  server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Could not start the server:", error);
  process.exitCode = 1;
});