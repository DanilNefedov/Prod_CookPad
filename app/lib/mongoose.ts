import mongoose from "mongoose";

const uri = process.env.MONGO_DB_URI;

if (!uri) {
  throw new Error("Please define the MONGO_DB_URI environment variable");
}

type MongooseCache = { promise: Promise<typeof mongoose> | null };

// The cache lives on globalThis so hot reload does not open new connections
const globalCache = globalThis as typeof globalThis & { mongooseCache?: MongooseCache };
const cache = (globalCache.mongooseCache ??= { promise: null });

async function connectDB() {
  cache.promise ??= mongoose
    .connect(uri as string, { bufferCommands: false, serverSelectionTimeoutMS: 10_000 })
    .catch((error) => {
      // Forget the failed attempt, otherwise every later request fails until a restart
      cache.promise = null;
      throw error;
    });

  return cache.promise;
}

// A session can only be started on an open connection
export async function startDbSession() {
  await connectDB();
  return mongoose.startSession();
}

export default connectDB;
