# Naeem Majumder — Portfolio (v2)

Personal portfolio built with **Node.js, Express 5, EJS (ejs-mate layouts) and MongoDB**.
Light and dark mode, no CSS framework, no front-end framework.

## Run it locally

```bash
npm install
cp .env.example .env        # then fill in the values
npm run dev                 # http://localhost:3000 (auto-restarts on save)
```

Create (or reset) the admin login once:

```bash
npm run create-admin -- yourname "a-long-password"
```

Admin panel: `/admin` — shows messages from the contact form.

## Environment variables

| Name | What it is |
|---|---|
| `MONGODB_URI` | MongoDB connection string (`ATLASDB_URL` also works) |
| `MONGODB_DB` | Database name, `portfolio` |
| `SECRET` | Long random string for admin sessions |
| `SITE_URL` | Public address, e.g. `https://naeem.vercel.app` |
| `NODE_ENV` | `production` on the server |

The public pages work even when the database is down. Only the contact form and `/admin` need MongoDB.

## Edit content

- **All text** (intro, stats, services, process, experience, education, skills, FAQ, contact, socials): `data/site.js`
- **Projects**: `data/projects.js` — add an object and put two images in `public/images/projects/`
  (`<name>-640.webp` and `<name>-1200.webp`, 16:10 screenshots).
- **Resume button**: set `resumeUrl` in `data/site.js` (it is hidden while it is `null`).

## Folder structure

```
app.js                 server setup
config/                env + database
controllers/           page and admin logic
data/                  site text and projects
middleware/            security, locals, auth
models/                Admin, Message (Mongoose)
routes/                public + admin routes
scripts/create-admin.js
validation/schemas.js  Joi rules
views/                 layouts, partials, pages, admin
public/                css, js, fonts, images
```

## Deploy on Vercel

1. Push this folder to its own GitHub repo.
2. vercel.com/new → import the repo. Vercel detects Express by itself (no build command needed).
3. Add the environment variables above, then deploy.
4. MongoDB Atlas → Network Access must allow Vercel (0.0.0.0/0), because Vercel has no fixed IP.

Notes: `app.js` exports the app for Vercel and only calls `listen()` when run locally.
Files in `public/` are served by Vercel's CDN; cache headers are in `vercel.json`.

Icons: Font Awesome Free (CC BY 4.0). Fonts: Archivo and Inter (SIL OFL 1.1).
