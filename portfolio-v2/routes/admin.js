const express = require("express");
const session = require("express-session");
const { MongoStore } = require("connect-mongo");
const passport = require("passport");
const mongoose = require("mongoose");
const env = require("../config/env");
const Admin = require("../models/Admin");
const ctrl = require("../controllers/admin");
const { csrf, sameOrigin, loginLimiter } = require("../middleware/security");
const { flash, requireAdmin, requireDB } = require("../middleware/auth");

passport.use(Admin.createStrategy());
passport.serializeUser(Admin.serializeUser());
passport.deserializeUser(Admin.deserializeUser());

const router = express.Router();

// Sessions exist only under /admin, so public visitors never create one.
// The session store is created on the first admin request, once MongoDB is connected.
let sessionMiddleware = null;
function adminSession(req, res, next) {
  if (env.isProd && !env.secret) {
    return res.status(503).render("pages/error", { title: "Admin unavailable", statusCode: 503, message: "SECRET is not set on the server." });
  }
  if (!sessionMiddleware) {
    sessionMiddleware = session({
      name: "pf.sid",
      secret: env.secret || "dev-only-secret-change-me",
      resave: false,
      saveUninitialized: false,
      store: MongoStore.create({
        client: mongoose.connection.getClient(),
        dbName: mongoose.connection.name,
        collectionName: "sessions",
        touchAfter: 24 * 3600,
        crypto: env.secret ? { secret: env.secret } : undefined,
      }),
      cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: env.isProd,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      },
    });
  }
  sessionMiddleware(req, res, next);
}

router.use(requireDB);
router.use(adminSession);
router.use(passport.initialize());
router.use(passport.session());
router.use(flash);
router.use(sameOrigin);
router.use(csrf);
router.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  res.locals.admin = req.user || null;
  next();
});

router.get("/login", ctrl.loginForm);
router.post("/login", loginLimiter, ctrl.login);
router.post("/logout", requireAdmin, ctrl.logout);

router.get("/", requireAdmin, ctrl.messages);
router.post("/messages/:id/read", requireAdmin, ctrl.toggleRead);
router.post("/messages/:id/delete", requireAdmin, ctrl.remove);

module.exports = router;
