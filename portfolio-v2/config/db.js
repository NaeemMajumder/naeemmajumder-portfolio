const mongoose = require("mongoose");
const env = require("./env");

// The public pages never wait for the database. Only the contact form and the admin panel use it.
// On Vercel every instance starts cold, so we connect lazily, retry after a failure,
// and let a request wait a few seconds for the connection instead of failing at once.

let connecting = null;
let lastError = null;

// A short, safe reason (no passwords) for the error page and the logs
function describe(err) {
  const msg = String((err && err.message) || err);
  if (/bad auth|authentication failed/i.test(msg)) return "MongoDB rejected the username or password in MONGODB_URI.";
  if (/ENOTFOUND|querySrv|getaddrinfo/i.test(msg)) return "The MongoDB host in MONGODB_URI could not be found. Check the connection string.";
  if (/Invalid scheme|Invalid connection string|URI|MongoParseError/i.test(msg) || err?.name === "MongoParseError")
    return "MONGODB_URI is not a valid connection string.";
  if (err?.name === "MongoServerSelectionError" || /timed out|Server selection/i.test(msg))
    return "Could not reach MongoDB. In Atlas → Network Access, allow 0.0.0.0/0 for Vercel.";
  return "MongoDB connection failed: " + msg.slice(0, 120);
}

function connectDB() {
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  if (!env.dbUrl) {
    lastError = "MONGODB_URI is not set on the server.";
    console.warn(lastError + " The contact form and admin panel are disabled.");
    return Promise.resolve();
  }
  if (connecting) return connecting;
  connecting = mongoose
    .connect(env.dbUrl, { dbName: env.dbName, serverSelectionTimeoutMS: 8000, maxPoolSize: 5 })
    .then(() => {
      lastError = null;
      console.log(`MongoDB connected (${mongoose.connection.name})`);
    })
    .catch((err) => {
      lastError = describe(err);
      console.error(lastError, "|", err && err.message);
    })
    .finally(() => {
      connecting = null; // allow a fresh try on the next request
    });
  return connecting;
}

const isDBReady = () => mongoose.connection.readyState === 1;

// Waits (up to `ms`) for a connection. Returns true when the database is usable.
async function ensureDB(ms = 9000) {
  if (isDBReady()) return true;
  await Promise.race([connectDB(), new Promise((r) => setTimeout(r, ms))]);
  return isDBReady();
}

const dbError = () => lastError;

module.exports = { connectDB, ensureDB, isDBReady, dbError };
