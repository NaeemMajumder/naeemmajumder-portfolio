const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const site = require("../data/site");
const env = require("../config/env");

// A short hash of each CSS/JS file, so browsers can cache them for a year
// and still get the new file right after a change.
const assetVersions = {};
function asset(file) {
  if (!assetVersions[file] || !env.isProd) {
    try {
      const buf = fs.readFileSync(path.join(__dirname, "..", "public", file));
      assetVersions[file] = crypto.createHash("md5").update(buf).digest("hex").slice(0, 8);
    } catch (e) {
      // On Vercel, public/ lives on the CDN, not inside the function: use the deployment id instead
      assetVersions[file] = (process.env.VERCEL_DEPLOYMENT_ID || process.env.VERCEL_GIT_COMMIT_SHA || "1").slice(-8);
    }
  }
  return `/${file}?v=${assetVersions[file]}`;
}

function isActive(currentPath, href) {
  if (href === "/") return currentPath === "/";
  if (href.startsWith("/#")) return false;
  return currentPath === href || currentPath.startsWith(href + "/");
}

module.exports = function locals(req, res, next) {
  res.locals.site = site;
  res.locals.siteUrl = env.siteUrl;
  res.locals.currentPath = req.path;
  res.locals.isActive = (href) => isActive(req.path, href);
  res.locals.asset = asset;
  res.locals.year = new Date().getFullYear();
  res.locals.title = null;
  res.locals.metaDescription = site.description;
  res.locals.ogImage = "/images/photos/hero-1100.webp";
  next();
};
