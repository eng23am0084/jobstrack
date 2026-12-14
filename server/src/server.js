require("dotenv").config();
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("./app");

const port = process.env.PORT || 5000;
let memoryServer;

function isPlaceholderUri(uri) {
  if (!uri || !uri.trim()) return true;
  const normalized = uri.trim();
  return normalized.includes("...");
}

async function start() {
  try {
    let mongoUri = process.env.MONGO_URI;

    if (isPlaceholderUri(mongoUri)) {
      memoryServer = await MongoMemoryServer.create();
      mongoUri = memoryServer.getUri();
      console.log("Using in-memory MongoDB (data resets on restart)");
    }

    await mongoose.connect(mongoUri);
    app.listen(port, () =>
      console.log(`JobTrack API listening on http://localhost:${port}`)
    );
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

start();

async function shutdown() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
