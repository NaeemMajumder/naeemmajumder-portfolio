const crypto = require("crypto");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");

// A fresh nonce per request lets the small inline theme script run under a strict CSP.
function nonce(req, res, next) {
  res.locals.nonce = crypto.randomBytes(16).toString("base64");
  next();
}

const headers = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", (req, res) => `'nonce-${res.locals.nonce}'`],
      styleSrc: ["'self'"],
      imgSrc: ["'self'", "data:"],
      fontSrc: ["'self'"],
      connectSrc: ["'self'"],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      upgradeInsecureRequests: [],
    },
  },
  crossOriginEmbedderPolicy: false,
});

const limiter = (max, minutes, message, skipFailedRequests = false) =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    limit: max,
    skipFailedRequests,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (req, res) => res.status(429).render("pages/error", { title: "Too many requests", statusCode: 429, message }),
  });

const contactLimiter = limiter(5, 15, "You have sent several messages. Please wait a few minutes and try again.", true);
const loginLimiter = limiter(10, 15, "Too many login attempts. Please wait 15 minutes.");

// CSRF token kept in the admin session. Every admin POST form sends it back.
function csrf(req, res, next) {
  if (!req.session.csrf) req.session.csrf = crypto.randomBytes(24).toString("hex");
  res.locals.csrfToken = req.session.csrf;
  if (req.method === "POST") {
    const sent = (req.body && req.body._csrf) || "";
    const a = Buffer.from(sent);
    const b = Buffer.from(req.session.csrf);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return res.status(403).render("pages/error", { title: "Form expired", statusCode: 403, message: "This form expired. Go back, refresh the page and try again." });
    }
  }
  next();
}

// Blocks form posts that come from another website.
function sameOrigin(req, res, next) {
  if (req.method !== "POST") return next();
  const origin = req.get("origin") || req.get("referer") || "";
  if (!origin) return next();
  try {
    if (new URL(origin).host === req.get("host")) return next();
  } catch (e) {}
  return res.status(403).render("pages/error", { title: "Forbidden", statusCode: 403, message: "This request came from another website." });
}

module.exports = { nonce, headers, contactLimiter, loginLimiter, csrf, sameOrigin };
