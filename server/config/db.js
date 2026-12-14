const mongoose = require('mongoose');

let memoryServer = null;

/**
 * Connect to MongoDB using MONGO_URI.
 * When USE_IN_MEMORY_DB=true (used for local testing without a local mongod),
 * starts an in-memory MongoDB instance via mongodb-memory-server.
 */
async function connectDB() {
  let uri = process.env.MONGO_URI;

  if (process.env.USE_IN_MEMORY_DB === 'true') {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
  }

  if (!uri) {
    throw new Error('MONGO_URI is not defined in environment variables.');
  }

  const conn = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  return conn;
}

/**
 * Cleanly close Mongoose connection and stop any in-memory server.
 */
async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
