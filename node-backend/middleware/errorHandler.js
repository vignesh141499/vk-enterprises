const { NODE_ENV } = require("../config/env");

function notFoundHandler(req, res) {
  res.status(404).json({
    ok: false,
    detail: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, _req, res, _next) {
  const status = err.status || err.statusCode || 500;
  const payload = {
    ok: false,
    detail: status >= 500 && NODE_ENV === "production" ? "Internal server error" : err.message || "Unexpected error",
  };
  res.status(status).json(payload);
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
