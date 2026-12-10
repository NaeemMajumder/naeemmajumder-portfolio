const express = require("express");
const ctrl = require("../controllers/public");
const { contactLimiter, sameOrigin } = require("../middleware/security");

const router = express.Router();

router.get("/", ctrl.home);
router.get("/about", ctrl.about);
router.get("/projects", ctrl.projects);
router.get("/projects/:slug", ctrl.project);
router.post("/contact", sameOrigin, contactLimiter, ctrl.contact);

// Old links keep working
router.get(["/review", "/blog"], (req, res) => res.redirect(301, "/"));

module.exports = router;
