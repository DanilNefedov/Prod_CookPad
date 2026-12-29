import { AuthError, CredentialsSignin } from "next-auth";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { signInWithEmail, signInWithProvider } from "./actions";
import { type Provider } from "./schema";

const signIn = vi.hoisted(() => vi.fn());

vi.mock("@/config/auth/auth", () => ({ signIn }));

const body = { email: "cook@test.dev", password: "Secret12" };

beforeEach(() => {
    signIn.mockReset();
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
