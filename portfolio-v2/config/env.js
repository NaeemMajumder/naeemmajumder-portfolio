// Loads .env in development and checks the variables the app needs.
const path = require("path");

if (process.env.NODE_ENV !== "production") {
  require("dotenv").config({ path: path.join(__dirname, "..", ".env"), quiet: true });
}

const env = {
  isProd: process.env.NODE_ENV === "production",
  port: Number(process.env.PORT) || 3000,
  // MONGODB_URI is the new name; ATLASDB_URL still works for the old setup
  dbUrl: process.env.MONGODB_URI || process.env.ATLASDB_URL || "",
  dbName: process.env.MONGODB_DB || undefined,
  secret: process.env.SECRET || "",
  // Public address for links and SEO. On Vercel it falls back to the project's production domain.
  siteUrl: (
    process.env.SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
  ).replace(/\/$/, ""),
};

if (env.isProd && (!env.dbUrl || !env.secret)) {
  console.error("Missing MONGODB_URI or SECRET. Set them in the hosting dashboard.");
}
if (env.secret && env.secret.length < 16) {
  console.warn("SECRET is shorter than 16 characters. Use a long random string.");
}

module.exports = env;
