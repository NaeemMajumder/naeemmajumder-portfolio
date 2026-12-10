const mongoose = require("mongoose");
const passport = require("passport");
const Message = require("../models/Message");
const { loginSchema, check } = require("../validation/schemas");

exports.loginForm = (req, res) => {
  if (req.isAuthenticated()) return res.redirect("/admin");
  res.render("admin/login", { title: "Admin login" });
};

exports.login = (req, res, next) => {
  const { errors } = check(loginSchema, req.body);
  if (errors) {
    req.flash("error", "Write your username and password.");
    return res.redirect("/admin/login");
  }
  passport.authenticate("local", (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      const tooMany = info && /attempt/i.test(info.name || info.message || "");
      req.flash("error", tooMany ? "Too many wrong attempts. Try again in 15 minutes." : "Wrong username or password.");
      return res.redirect("/admin/login");
    }
    const returnTo = req.session.returnTo;
    // passport 0.7 creates a new session on login, which blocks session fixation.
    req.logIn(user, (err2) => {
      if (err2) return next(err2);
      req.flash("success", "You are logged in.");
      res.redirect(returnTo && returnTo.startsWith("/admin") ? returnTo : "/admin");
    });
  })(req, res, next);
};

exports.logout = (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    req.session.destroy(() => {
      res.clearCookie("pf.sid");
      res.redirect("/admin/login");
    });
  });
};

exports.messages = async (req, res) => {
  const filter = req.query.show === "unread" ? { read: false } : {};
  const [messages, total, unread] = await Promise.all([
    Message.find(filter).sort({ createdAt: -1, _id: -1 }).limit(200).lean(),
    Message.countDocuments(),
    Message.countDocuments({ read: false }),
  ]);
  res.render("admin/messages", { title: "Messages", messages, total, unread, show: req.query.show || "all" });
};

const validId = (id) => mongoose.isValidObjectId(id);

exports.toggleRead = async (req, res) => {
  if (validId(req.params.id)) {
    const msg = await Message.findById(req.params.id);
    if (msg) {
      msg.read = !msg.read;
      await msg.save();
    }
  }
  res.redirect("/admin");
};

exports.remove = async (req, res) => {
  const deleted = validId(req.params.id) ? await Message.findByIdAndDelete(req.params.id) : null;
  req.flash(deleted ? "success" : "error", deleted ? "Message deleted." : "That message was not found.");
  res.redirect("/admin");
};
