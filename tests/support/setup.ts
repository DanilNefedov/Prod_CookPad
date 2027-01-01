import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { afterAll, beforeEach, inject, vi } from "vitest";

// Every test file gets its own database in the temporary server
const uri = new URL(inject("mongoUri"));
uri.pathname = `/test-${randomUUID()}`;
process.env.MONGO_DB_URI = uri.toString();
process.env.APP_MAIN_URL = "http://localhost";

vi.mock("@/shared/server/cloudinary", () => ({
    getCloudinary: () => ({
        uploader: {
            upload: async () => ({ secure_url: "https://cloudinary.test/avatar.webp" }),
            destroy: async () => ({}),
        },
        api: {
            resources: async () => ({ resources: [] }),
            delete_resources: async () => ({}),
            delete_folder: async () => ({}),
        },
    }),
}));

vi.stubGlobal("fetch", () => {
    throw new Error("Tests must not use the network");
});

beforeEach(async () => {
    const { default: connectDB } = await import("@/app/lib/mongoose");
    await connectDB();
    for (const model of Object.values(mongoose.models)) {
        await model.init();
        await model.deleteMany({}, { withDeleted: true });
    }
});

afterAll(async () => {
    await mongoose.disconnect();
});
