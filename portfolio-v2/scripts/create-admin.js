// Creates an admin account, or resets the password of an existing one.
// Usage:  npm run create-admin -- <username> <password>
const mongoose = require("mongoose");
const env = require("../config/env");
const Admin = require("../models/Admin");

async function main() {
  const [username, password] = process.argv.slice(2);
  if (!username || !password) {
    console.log("Usage: npm run create-admin -- <username> <password>");
    process.exit(1);
  }
  if (password.length < 10) {
    console.log("Use a password of at least 10 characters.");
    process.exit(1);
  }
  if (!env.dbUrl) {
    console.log("MONGODB_URI is missing in .env");
    process.exit(1);
  }
  await mongoose.connect(env.dbUrl, { dbName: env.dbName });
  console.log(`Connected to database "${mongoose.connection.name}"`);
  const existing = await Admin.findOne({ username });
  if (existing) {
    await existing.setPassword(password);
    if (existing.resetAttempts) await existing.resetAttempts();
    await existing.save();
    console.log(`Password updated for "${username}".`);
  } else {
    await Admin.register(new Admin({ username }), password);
    console.log(`Admin "${username}" created.`);
  }
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
