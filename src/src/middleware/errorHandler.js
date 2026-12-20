function notFound(req, res) {
  res.status(404).json({
    error: "not_found",
    message: `route ${req.method} ${req.path} doesn't exist. it never did.`,
  });
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err.type === "entity.parse.failed")
    return res.status(400).json({ error: "invalid_json", message: "that json is broken. try again." });
  if (err.type === "entity.too.large")
    return res.status(413).json({ error: "too_large", message: "request body too big. this is a url shortener." });

  const status = err.status || err.statusCode || 500;
  const expose = status < 500 || process.env.NODE_ENV !== "production";

  if (status >= 500) console.error(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${err.stack || err.message}`);

  res.status(status).json({
    error: status >= 500 ? "internal_error" : err.code || "bad_request",
    message: expose ? err.message : "something broke. we're looking into it (probably).",
  });
}

module.exports = { notFound, errorHandler };
