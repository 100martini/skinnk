require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const path = require("path");
const rateLimit = require("express-rate-limit");
const prisma = require("./config/database");
const apiRoutes = require("./routes/api");
const { handleRedirect } = require("./controllers/redirectController");
const { apiKeyGuard } = require("./middleware/apiKeyGuard");
const { notFound, errorHandler } = require("./middleware/errorHandler");
const { startGraveyard } = require("./utils/graveyard");

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. refusing to start.");
  process.exit(1);
}
if (process.env.NODE_ENV === "production" && !process.env.BASE_URL) {
  console.warn("BASE_URL is not set. short links will use the request's host header.");
}

const app = express();
const PORT = parseInt(process.env.PORT) || 3001;
const trustProxy = process.env.TRUST_PROXY ?? "1";

app.disable("x-powered-by");
app.set("trust proxy", /^\d+$/.test(trustProxy) ? parseInt(trustProxy) : trustProxy);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:"],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
        upgradeInsecureRequests: process.env.BASE_URL?.startsWith("https://") ? [] : null,
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);

if (process.env.FRONTEND_URL) app.use("/api", cors({ origin: process.env.FRONTEND_URL.split(",") }));
app.use(express.json({ limit: "10kb" }));

const limiter = (windowMs, max, message) =>
  rateLimit({ windowMs, max, standardHeaders: true, legacyHeaders: false, message: { error: "rate_limited", message } });

app.get("/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "alive", uptime: process.uptime(), timestamp: new Date().toISOString() });
  } catch {
    res.status(503).json({ status: "db_unreachable", timestamp: new Date().toISOString() });
  }
});

app.use(
  "/api",
  limiter(
    parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    parseInt(process.env.RATE_LIMIT_MAX) || 300,
    "slow down. the links aren't going anywhere."
  )
);
app.post("/api/links", limiter(60 * 1000, 10, "10 links per minute. you're not a machine. or are you?"));
app.use("/api", apiKeyGuard, apiRoutes);
app.use("/api", notFound);

app.get("/:slug([a-z0-9-]{2,20})", limiter(60 * 1000, 120, "too many redirects. take a breath."), handleRedirect);

const clientDist = path.join(__dirname, "..", "client", "dist");
app.use(
  "/assets",
  express.static(path.join(clientDist, "assets"), { immutable: true, maxAge: "1y", fallthrough: false })
);
app.use(express.static(clientDist, { index: false, maxAge: "1h" }));

app.get("*", (req, res, next) => {
  res.set("Cache-Control", "no-cache");
  res.sendFile(path.join(clientDist, "index.html"), (err) => {
    if (err) res.status(404).json({ error: "not_found", message: "nothing here." });
  });
});

app.use(errorHandler);

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`skinnk running on port ${PORT}`);
  if (process.env.API_KEY) console.log("admin api key: enabled");
  startGraveyard();
});

server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;

let shuttingDown = false;
function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`${signal} received. finishing in-flight requests...`);
  server.close(async () => {
    await prisma.$disconnect().catch(() => {});
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("unhandledRejection", (err) => console.error("[unhandledRejection]", err));
