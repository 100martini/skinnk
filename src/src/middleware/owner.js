const crypto = require("crypto");

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{32,128}$/;

function resolveOwner(req, res, next) {
  if (req.isAdmin) return next();

  const token = req.get("x-skinnk-owner");
  if (!token || !TOKEN_PATTERN.test(token))
    return res.status(401).json({ error: "no_owner", message: "missing owner token. refresh the page and try again." });

  req.ownerHash = crypto.createHash("sha256").update(token).digest("hex");
  next();
}

function ownerScope(req) {
  return req.isAdmin ? {} : { ownerHash: req.ownerHash };
}

module.exports = { resolveOwner, ownerScope };
