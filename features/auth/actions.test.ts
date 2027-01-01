import { AuthError, CredentialsSignin } from "next-auth";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { conflict } from "@/shared/server/errors";
import { registerWithEmail, signInWithEmail, signInWithProvider } from "./actions";
import { type Provider } from "./schema";

const signIn = vi.hoisted(() => vi.fn());

const registerUser = vi.hoisted(() => vi.fn());

vi.mock("@/config/auth/auth", () => ({ signIn }));
vi.mock("./service", () => ({ registerUser }));

const body = { email: "cook@test.dev", password: "Secret12" };

beforeEach(() => {
    signIn.mockReset();
    registerUser.mockReset();
});

describe("signInWithEmail", () => {
    it("opens the home page after a successful sign in", async () => {
        await expect(signInWithEmail(body)).rejects.toMatchObject({
            digest: expect.stringContaining(";/home;"),
        });
        expect(signIn).toHaveBeenCalledWith("credentials", { ...body, redirect: false });
    });

    it("reports a wrong email or password", async () => {
        signIn.mockRejectedValue(new CredentialsSignin());

        expect(await signInWithEmail(body)).toBe("wrong-credentials");
    });

    it("does not blame the password when the server fails", async () => {
        signIn.mockRejectedValue(new AuthError("Database is down"));

        expect(await signInWithEmail(body)).toBe("unavailable");
    });

    it("does not call the server with an empty field", async () => {
        expect(await signInWithEmail({ ...body, password: "" })).toBe("wrong-credentials");
        expect(signIn).not.toHaveBeenCalled();
    });
});

describe("signInWithProvider", () => {
    it("starts the sign in and returns to the home page", async () => {
        await signInWithProvider("google");

        expect(signIn).toHaveBeenCalledWith("google", { redirectTo: "/home" });
    });

    it("refuses an unknown provider", async () => {
        await expect(signInWithProvider("credentials" as Provider)).rejects.toThrow();
        expect(signIn).not.toHaveBeenCalled();
    });
});

describe("registerWithEmail", () => {
    const user = { ...body, name: "Cook" };

    it("creates the account, signs in and opens the home page", async () => {
        await expect(registerWithEmail(user)).rejects.toMatchObject({
            digest: expect.stringContaining(";/home;"),
        });
        expect(registerUser).toHaveBeenCalledWith(user);
        expect(signIn).toHaveBeenCalledOnce();
    });

    it("opens the login page when only the sign in fails", async () => {
        signIn.mockRejectedValue(new AuthError("Database is down"));

        await expect(registerWithEmail(user)).rejects.toMatchObject({
            digest: expect.stringContaining(";/login;"),
        });
    });

    it("names every wrong field and creates nothing", async () => {
        const avatar = new File([new Uint8Array(1024 * 1024 + 1)], "a.gif", { type: "image/gif" });
        const wrong = { name: "Повар", email: "cook", password: "short", avatar };

        expect(Object.keys(await registerWithEmail(wrong)).sort()).toEqual([
            "avatar",
            "email",
            "name",
            "password",
        ]);
        expect(registerUser).not.toHaveBeenCalled();
    });

    it("does not let the browser choose the user id", async () => {
        const forged = { ...user, connection_id: "somebody-else" };

        expect(await registerWithEmail(forged)).toHaveProperty("form");
        expect(registerUser).not.toHaveBeenCalled();
    });

    it("says that the email is taken", async () => {
        registerUser.mockRejectedValue(conflict("This email is already used."));

        expect(await registerWithEmail(user)).toEqual({ email: "This email is already used." });
    });
});
