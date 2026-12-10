const projects = require("../data/projects");
const Message = require("../models/Message");
const { contactSchema, check } = require("../validation/schemas");
const { ensureDB } = require("../config/db");
const ExpressError = require("../utils/ExpressError");

const byCategory = (c) => projects.filter((p) => p.category === c);

function homeData(extra = {}) {
  return {
    current: byCategory("current"),
    hackathon: byCategory("hackathon")[0],
    form: { values: {}, errors: null, sent: false, failed: false },
    ...extra,
  };
}

exports.home = (req, res) => {
  const data = homeData();
  data.form.sent = req.query.sent === "1";
  res.render("pages/home", data);
};

exports.about = (req, res) => {
  res.render("pages/about", { title: "About", metaDescription: `About ${res.locals.site.name}: experience, education and skills.` });
};

exports.projects = (req, res) => {
  res.render("pages/projects", {
    title: "Projects",
    metaDescription: "Websites, e-commerce stores and business systems built by Naeem Majumder.",
    current: byCategory("current"),
    hackathon: byCategory("hackathon"),
    earlier: byCategory("earlier"),
  });
};

exports.project = (req, res) => {
  const i = projects.findIndex((p) => p.slug === req.params.slug);
  if (i === -1) throw new ExpressError(404, "This project does not exist.");
  const project = projects[i];
  res.render("pages/project", {
    title: project.title,
    metaDescription: project.summary,
    ogImage: `/images/projects/${project.image}-1200.webp`,
    project,
    next: projects[(i + 1) % projects.length],
  });
};

exports.contact = async (req, res) => {
  const { value, errors } = check(contactSchema, req.body);

  // Bots fill the hidden "website" field. Pretend it worked and drop it.
  if (value.website) return res.redirect(303, "/?sent=1#contact");

  if (errors || !(await ensureDB())) {
    const data = homeData();
    data.form = { values: value, errors, sent: false, failed: !errors };
    return res.status(errors ? 400 : 503).render("pages/home", data);
  }

  const { website, ...message } = value;
  await Message.create(message);
  res.redirect(303, "/?sent=1#contact");
};
