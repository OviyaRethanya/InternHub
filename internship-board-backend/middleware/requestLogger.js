/**
 * Structured HTTP request/response logger middleware.
 * Logs timestamp, HTTP method, path, status code, latency, and client IP
 * without logging request bodies, headers, or sensitive credentials.
 */
function requestLogger(req, res, next) {
  const startTime = process.hrtime.bigint();

  res.on('finish', () => {
    const elapsedNs = process.hrtime.bigint() - startTime;
    const durationMs = (Number(elapsedNs) / 1e6).toFixed(2);
    const timestamp = new Date().toISOString();
    const clientIp = req.ip || req.socket?.remoteAddress || 'unknown';

    console.log(
      `[${timestamp}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${durationMs}ms) [ip=${clientIp}]`
    );
  });

  next();
}

module.exports = requestLogger;

