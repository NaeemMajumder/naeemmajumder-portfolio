const env = require("./config/env");
const path = require("path");
const express = require("express");
const ejsMate = require("ejs-mate");
const compression = require("compression");
const { connectDB } = require("./config/db");
const { nonce, headers } = require("./middleware/security");
const locals = require("./middleware/locals");
const ExpressError = require("./utils/ExpressError");

const app = express();

app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.set("trust proxy", 1); // Render, Vercel and most hosts sit behind one proxy
app.disable("x-powered-by");

app.use(compression());
app.use(nonce);
app.use(headers);

// Static files: images and fonts are cached for a year, CSS/JS use ?v=hash links
app.use(
  express.static(path.join(__dirname, "public"), {
    maxAge: env.isProd ? "365d" : 0,
    immutable: env.isProd,
    index: false,
  })
);

app.use(locals);
app.use(express.urlencoded({ extended: false, limit: "20kb" }));

app.get("/robots.txt", (req, res) => {
  res.type("text/plain").send(`User-agent: *\nDisallow: /admin\nSitemap: ${env.siteUrl}/sitemap.xml\n`);
});
app.get("/sitemap.xml", (req, res) => {
  const projects = require("./data/projects");
  const urls = ["/", "/about", "/projects", ...projects.map((p) => `/projects/${p.slug}`)];
  res.type("application/xml").send(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
      urls.map((u) => `  <url><loc>${env.siteUrl}${u}</loc></url>`).join("\n") +
      `\n</urlset>\n`
  );
});
app.get("/site.webmanifest", (req, res) => {
  res.type("application/manifest+json").send(
    JSON.stringify({
      name: "Naeem Majumder",
      short_name: "Naeem",
      icons: [
        { src: "/images/brand/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/images/brand/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
      ],
      theme_color: "#16181C",
      background_color: "#16181C",
      display: "standalone",
    })
  );
});

app.use("/admin", require("./routes/admin"));
app.use("/", require("./routes/public"));

app.use((req, res, next) => next(new ExpressError(404, "This page does not exist.")));

app.use((err, req, res, next) => {
  const statusCode = err.statusCode || err.status || 500;
  if (statusCode >= 500) console.error(err);
  if (res.headersSent) return next(err);
  const message = statusCode >= 500 ? "Something went wrong on our side. Please try again." : err.message;
  const titles = { 400: "Bad request", 403: "Forbidden", 404: "Page not found", 429: "Too many requests" };
  res.status(statusCode).render("pages/error", { title: titles[statusCode] || "Error", statusCode, message });
});

connectDB();

// Vercel imports this file and runs the app as a function.
// Locally (npm run dev / npm start) we start the server ourselves.
if (require.main === module) {
  app.listen(env.port, () => console.log(`Server running on http://localhost:${env.port}`));
}

module.exports = app;
