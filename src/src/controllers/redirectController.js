const prisma = require("../config/database");
const { isDuplicateClick, getVisitorIp } = require("../utils/clickDedup");
const { deadLinkPage, expiredLinkPage } = require("../utils/errorPages");

async function handleRedirect(req, res, next) {
  try {
    const { slug } = req.params;
    const link = await prisma.link.findUnique({ where: { slug } });

    res.set("Cache-Control", "no-store");

    if (!link) return res.status(404).type("html").send(deadLinkPage(slug));
    if (link.expiresAt <= new Date()) return res.status(410).type("html").send(expiredLinkPage(slug));

    if (!isDuplicateClick(slug, getVisitorIp(req))) {
      prisma.click
        .create({
          data: {
            linkId: link.id,
            referrer: req.get("referer")?.slice(0, 500) || null,
            userAgent: req.get("user-agent")?.slice(0, 500) || null,
          },
        })
        .catch((err) => console.error("[click] failed to record:", err.message));
    }

    res.redirect(302, link.original);
  } catch (err) {
    next(err);
  }
}

module.exports = { handleRedirect };
