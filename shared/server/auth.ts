import "server-only";
import { auth } from "@/config/auth/auth";

export type SessionUser = { id: string };

/** The signed-in user. The only place where the server learns who is asking. */
export async function getSessionUser(): Promise<SessionUser | null> {
    const session = await auth();
    const id = session?.user?.connection_id;

    return id ? { id } : null;
}
