const LOG_API_URL = "http://4.224.186.213/evaluation-service/logs";
const BEARER_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJnbWFkaGF2MDI0QGdhbWlsLmNvbSIsImV4cCI6MTc4MTA3Nzc1MiwiaWF0IjoxNzgxMDc2ODUyLCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiOThiODdkNDgtMzNhMC00ZTlkLTlhNGYtODllN2E1M2M3MmYxIiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoibWFkaGF2IGd1cHRhIiwic3ViIjoiMGQ0NGI5ZDMtYTE4Ny00MzViLTk2OTYtODQ5ZTQxNTYzY2E4In0sImVtYWlsIjoiZ21hZGhhdjAyNEBnYW1pbC5jb20iLCJuYW1lIjoibWFkaGF2IGd1cHRhIiwicm9sbE5vIjoiMjMxNTIwMDAxNyIsImFjY2Vzc0NvZGUiOiJSUHNnWXQiLCJjbGllbnRJRCI6IjBkNDRiOWQzLWExODctNDM1Yi05Njk2LTg0OWU0MTU2M2NhOCIsImNsaWVudFNlY3JldCI6IldIbU1ZcFV4WnNOY0RnWHEifQ.O7HgcTmH-Gy2ugbFqPBboasllsx5BvFPvYxIGdeCoD4";

const validStacks = ["backend", "frontend"];
const validLevels = ["debug", "info", "warn", "error", "fatal"];
const validPackagesFrontend = [
  "api",
  "component",
  "hook",
  "page",
  "state",
  "style",
  "auth",
  "config",
  "middleware",
  "utils",
];
const validPackagesBackend = [
  "handler",
  "repository",
  "route",
  "service",
  "auth",
  "config",
  "middleware",
  "utils",
];

export async function Log(stack, level, _package, message) {
  if (!validStacks.includes(stack)) {
    console.error(
      `[Log Middleware] Invalid stack: "${stack}". Allowed: ${validStacks.join(", ")}`
    );
    return;
  }
  if (!validLevels.includes(level)) {
    console.error(
      `[Log Middleware] Invalid level: "${level}". Allowed: ${validLevels.join(", ")}`
    );
    return;
  }
  const allowedPackages =
    stack === "backend" ? validPackagesBackend : validPackagesFrontend;
  if (!allowedPackages.includes(_package)) {
    console.error(
      `[Log Middleware] Invalid package: "${_package}" for stack "${stack}". Allowed: ${allowedPackages.join(", ")}`
    );
    return;
  }

  try {
    const response = await fetch(LOG_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${BEARER_TOKEN}`,
      },
      body: JSON.stringify({ stack, level, package: _package, message }),
    });

    if (!response.ok) {
      throw new Error(`Log API responded with ${response.status}`);
    }

    const data = await response.json();
    console.log(`[Log Middleware] Log created: ${data.logID}`);
    return data;
  } catch (error) {
    console.error("[Log Middleware] Failed to send log:", error.message);
  }
}
