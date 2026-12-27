import { beforeEach, describe, expect, it, vi } from "vitest";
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
vi.mock("@/firebase", () => ({ storage: {} }));

const { handleRegister } = await import("@/app/(authorization)/register/function");
const config = auth.config as AuthConfig;

const routes: Record<
    string,
    Record<string, (request: Request) => Promise<Response | undefined>>
> = {
    "/api/user": users,
    "/api/user/credentials": credentials,
    "/api/cook/history": history,
};

const form = {
    email: "cook@test.dev",
    password: "Secret123",
    name: "Cook",
    connection_id: "cook-id",
    image: "",
} as Parameters<typeof handleRegister>[0];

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
        expect(await handleRegister(form)).toEqual({ error: null });

        expect(await logIn(form.email, form.password)).toMatchObject({
            id: "cook-id",
            name: "Cook",
            email: form.email,
        });
        expect(await CookHistory.countDocuments({ connection_id: "cook-id" })).toBe(1);
    });

    it("does not store the password as plain text", async () => {
        await handleRegister(form);

        const user = await User.findOne({ email: form.email });
        expect(user.password).not.toContain(form.password);
    });

    it("refuses an email that is already taken", async () => {
        await handleRegister(form);

        const second = await handleRegister({ ...form, connection_id: "second-id" });
        expect(second).toEqual({ error: { email: true } });
        expect(await User.countDocuments()).toBe(1);
    });

    it("refuses a wrong password and an unknown email", async () => {
        await handleRegister(form);

        expect(await logIn(form.email, "wrong")).toBeNull();
        expect(await logIn("nobody@test.dev", form.password)).toBeNull();
    });

    it.todo("lets in an email with a plus sign");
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
