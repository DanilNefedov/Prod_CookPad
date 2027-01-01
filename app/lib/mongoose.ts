import mongoose from "mongoose";
import { connectDb } from "@/shared/server/db";

// Old routes use this file, new ones take shared/server/db
// A session can only be started on an open connection
export async function startDbSession() {
  await connectDb();
  return mongoose.startSession();
}

export default connectDb;
