const { Router } = require("express");
const links = require("../controllers/linkController");
const { resolveOwner } = require("../middleware/owner");

const router = Router();

router.get("/links/:slug/qr", links.getLinkQR);

router.use(resolveOwner);

router.get("/stats", links.getGlobalStats);

router.post("/links", links.createLink);
router.get("/links", links.getAllLinks);
router.post("/links/bulk-delete", links.bulkDelete);
router.get("/links/:slug", links.getLink);
router.get("/links/:slug/stats", links.getLinkStats);
router.patch("/links/:slug", links.updateLink);
router.delete("/links/:slug", links.deleteLink);

module.exports = router;
