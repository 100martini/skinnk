const crypto = require("crypto");

const digest = (value) => crypto.createHash("sha256").update(String(value)).digest();

function apiKeyGuard(req, res, next) {
  const requiredKey = process.env.API_KEY;
  const provided = req.get("x-api-key");

  if (!provided) return next();

  if (!requiredKey || !crypto.timingSafeEqual(digest(provided), digest(requiredKey)))
    return res.status(403).json({ error: "forbidden", message: "wrong api key. nice try though." });

  req.isAdmin = true;
  next();
}

module.exports = { apiKeyGuard };
