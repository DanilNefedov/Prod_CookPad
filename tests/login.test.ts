import { beforeEach, describe, expect, it, vi } from "vitest";
import { registerUser } from "@/features/auth/service";
import * as history from "@/app/api/cook/history/route";
import * as credentials from "@/app/api/user/credentials/route";
import * as users from "@/app/api/user/route";
import CookHistory from "@/app/models/cook-history";
import User from "@/app/models/user";

type AuthConfig = {
    providers: { id: string; options?: { authorize: (input: object) => Promise<unknown> } }[];
    callbacks: { signIn: (input: object) => Promise<boolean> };
};

const auth = vi.hoisted(() => ({ config: undefined as unknown }));

vi.mock("next-auth", () => ({
    default: (config: unknown) => {
        auth.config = config;
        return { handlers: {}, auth: vi.fn(), signIn: vi.fn(), signOut: vi.fn() };
    },
}));

await import("@/config/auth/auth");
const config = auth.config as AuthConfig;

const routes: Record<
    string,
    Record<string, (request: Request) => Promise<Response | undefined>>
> = {
    "/api/user": users,
    "/api/user/credentials": credentials,
    "/api/cook/history": history,
};

const form = { email: "cook@test.dev", password: "Secret12", name: "Cook" };

function logIn(email: string, password: string) {
    const provider = config.providers.find(({ id }) => id === "credentials");
    return provider?.options?.authorize({ email, password });
}

beforeEach(() => {
    // The login code calls its own API over HTTP, so send those calls to the handlers
    vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
        const request = new Request(url, init);
        return routes[new URL(url).pathname][request.method](request);
    });
});

describe("email login", () => {
    it("registers a user and lets them in", async () => {
        await registerUser(form);

        const user = await User.findOne({ email: form.email });
        expect(await logIn(form.email, form.password)).toMatchObject({
            id: user.connection_id,
            name: "Cook",
            email: form.email,
        });
        expect(await CookHistory.countDocuments({ connection_id: user.connection_id })).toBe(1);
    });

    it("does not store the password as plain text", async () => {
        await registerUser(form);

        const user = await User.findOne({ email: form.email });
        expect(user.password).not.toContain(form.password);
    });

    it("refuses an email that is already taken", async () => {
        await registerUser(form);

        await expect(registerUser(form)).rejects.toMatchObject({ code: "CONFLICT" });
        expect(await User.countDocuments()).toBe(1);
    });

    it("refuses a wrong password and an unknown email", async () => {
        await registerUser(form);

        expect(await logIn(form.email, "wrong")).toBeNull();
        expect(await logIn("nobody@test.dev", form.password)).toBeNull();
    });

    it("lets in an email with a plus sign", async () => {
        await registerUser({ ...form, email: "cook+1@test.dev" });

        expect(await logIn("cook+1@test.dev", form.password)).toMatchObject({ name: "Cook" });
    });

    it("saves the address of the avatar", async () => {
        await registerUser({ ...form, avatar: new File(["x"], "me.png", { type: "image/png" }) });

        const user = await User.findOne({ email: form.email });
        expect(user.img).toBe("https://cloudinary.test/avatar.webp");
    });

    it("creates nothing when one of the records fails", async () => {
        vi.spyOn(CookHistory, "create").mockRejectedValueOnce(new Error("Database is down"));

        await expect(registerUser(form)).rejects.toThrow("Database is down");
        expect(await User.countDocuments()).toBe(0);
    });

    it.todo("never returns the password hash from the API");
});

describe("Google login", () => {
    const google = {
        account: { provider: "google", providerAccountId: "google-id" },
        profile: { name: "Cook", email: "cook@gmail.test", picture: "photo.jpg" },
    };

    it("creates the user on the first login only", async () => {
        expect(await config.callbacks.signIn(google)).toBe(true);
        expect(await config.callbacks.signIn(google)).toBe(true);

        const found = await User.find({ connection_id: "google-id" });
        expect(found).toHaveLength(1);
        expect(found[0]).toMatchObject({ name: "Cook", img: "photo.jpg", provider: "google" });
    });
});
