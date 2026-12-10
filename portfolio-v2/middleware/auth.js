const { ensureDB, dbError } = require("../config/db");

// One-time messages shown after a redirect (stored in the admin session).
function flash(req, res, next) {
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;
  req.flash = (type, text) => (req.session.flash = { type, text });
  next();
}

function requireAdmin(req, res, next) {
  if (req.isAuthenticated()) return next();
  req.session.returnTo = req.originalUrl;
  req.flash("error", "Please log in first.");
  res.redirect("/admin/login");
}

async function requireDB(req, res, next) {
  if (await ensureDB()) return next();
  res.status(503).render("pages/error", {
    title: "Database not connected",
    statusCode: 503,
    message: dbError() || "The database is not connected right now. Please try again in a minute.",
  });
}

module.exports = { flash, requireAdmin, requireDB };
