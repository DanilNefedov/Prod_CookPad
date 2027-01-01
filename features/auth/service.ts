import "server-only";
import { randomUUID } from "node:crypto";
import { hash } from "bcryptjs";
// The old models stay until the database is rewritten
/* eslint-disable no-restricted-imports */
import CookHistory from "@/app/models/cook-history";
import User from "@/app/models/user";
/* eslint-enable no-restricted-imports */
import { connectDb, withTransaction } from "@/shared/server/db";
import { AppError, conflict } from "@/shared/server/errors";
import { deleteAvatar, uploadAvatar } from "./avatar";
import { type RegisterBody } from "./schema";

const PROVIDER = "credentials";
const HASH_ROUNDS = 10;

/** Creates a user with an email and a password. */
export async function registerUser({ name, email, password, avatar }: RegisterBody): Promise<void> {
    await connectDb();
    if (await User.exists({ email, provider: PROVIDER })) {
        throw conflict("This email is already used.");
    }

    const userId = randomUUID();
    const user = {
        name,
        email,
        password: await hash(password, HASH_ROUNDS),
        provider: PROVIDER,
        connection_id: userId,
        popular_config: [],
        img: avatar ? await saveAvatar(userId, avatar) : "",
    };

    try {
        await withTransaction(async (session) => {
            await User.create([user], { session });
            await CookHistory.create([{ connection_id: userId, history_links: [] }], { session });
        });
    } catch (error) {
        if (avatar) await deleteAvatar(userId);
        throw error;
    }
}

async function saveAvatar(userId: string, avatar: File) {
    try {
        return await uploadAvatar(userId, avatar);
    } catch (cause) {
        const text = "The picture was not uploaded. Try again or choose another one.";
        throw new AppError("INVALID_INPUT", text, { avatar: [text] }, cause);
    }
}
