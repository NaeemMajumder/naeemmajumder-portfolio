const mongoose = require("mongoose");
const passportLocalMongoose = require("passport-local-mongoose").default;

const adminSchema = new mongoose.Schema({});

// Locks the account for 15 minutes after 10 wrong passwords.
adminSchema.plugin(passportLocalMongoose, {
  limitAttempts: true,
  maxAttempts: 10,
  unlockInterval: 15 * 60 * 1000,
});

module.exports = mongoose.model("Admin", adminSchema);
