import "server-only";
import mongoose, { type ClientSession } from "mongoose";

// Lives on globalThis so hot reload does not open new connections.
const globalForDb = globalThis as typeof globalThis & { dbPromise?: Promise<typeof mongoose> };

export function connectDb() {
    globalForDb.dbPromise ??= mongoose
        .connect(getUri(), { bufferCommands: false, serverSelectionTimeoutMS: 10_000 })
        .catch((error: unknown) => {
            // Forget the failed attempt, otherwise the server stays broken after the database is back.
            globalForDb.dbPromise = undefined;
            throw error;
        });

    return globalForDb.dbPromise;
}

/** Saves everything or nothing: an error inside `work` undoes all its changes. */
export function withTransaction<Result>(work: (session: ClientSession) => Promise<Result>) {
    return mongoose.connection.transaction(work);
}

function getUri() {
    const uri = process.env.MONGO_DB_URI;
    if (!uri) throw new Error("Please define the MONGO_DB_URI environment variable");

    return uri;
}
