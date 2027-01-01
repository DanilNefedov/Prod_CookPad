"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn } from "@/config/auth/auth";
import { toAppError } from "@/shared/server/errors";
import { getRegisterErrors } from "./lib";
import {
    providerSchema,
    registerBodySchema,
    signInBodySchema,
    type Provider,
    type RegisterBody,
    type RegisterErrors,
    type SignInBody,
    type SignInError,
} from "./schema";
import { registerUser } from "./service";

const AFTER_SIGN_IN = "/home";

/** Opens the home page, or returns the reason why the user was not let in. */
export async function signInWithEmail(body: SignInBody): Promise<SignInError> {
    const parsed = signInBodySchema.safeParse(body);
    if (!parsed.success) return "wrong-credentials";

    try {
        await signIn("credentials", { ...parsed.data, redirect: false });
    } catch (error) {
        if (!(error instanceof AuthError)) throw error;
        return error.type === "CredentialsSignin" ? "wrong-credentials" : "unavailable";
    }
    redirect(AFTER_SIGN_IN);
}

/** Creates an account and opens the home page, or returns what to correct. */
export async function registerWithEmail(body: RegisterBody): Promise<RegisterErrors> {
    const errors = getRegisterErrors(body);
    if (errors) return errors;

    const user = registerBodySchema.parse(body);
    try {
        await registerUser(user);
    } catch (error) {
        const { code, message, fields } = toAppError(error);
        if (code === "CONFLICT") return { email: message };
        if (fields?.avatar) return { avatar: message };
        return { form: message };
    }

    // The account exists already, so a failure here must not look like a failed registration
    await signInWithEmail(user);
    redirect("/login");
}

export async function signInWithProvider(provider: Provider) {
    await signIn(providerSchema.parse(provider), { redirectTo: AFTER_SIGN_IN });
}
