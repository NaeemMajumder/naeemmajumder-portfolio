const mongoose = require("mongoose");
const env = require("./env");

// The public pages never wait for the database. Only the contact form and the admin panel use it.
let connecting = null;
async function connectDB() {
  if (connecting) return connecting; // serverless: reuse one connection per instance
  connecting = doConnect();
  return connecting;
}
async function doConnect() {
  if (!env.dbUrl) {
    console.warn("MONGODB_URI is not set: the contact form and admin panel are disabled.");
    return;
  }
  try {
    await mongoose.connect(env.dbUrl, { dbName: env.dbName, serverSelectionTimeoutMS: 10000, maxPoolSize: 5 });
    console.log("MongoDB connected");
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
  }
}

const isDBReady = () => mongoose.connection.readyState === 1;

module.exports = { connectDB, isDBReady };
