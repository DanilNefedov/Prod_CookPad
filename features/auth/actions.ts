"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn } from "@/config/auth/auth";
import {
    providerSchema,
    signInBodySchema,
    type Provider,
    type SignInBody,
    type SignInError,
} from "./schema";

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

export async function signInWithProvider(provider: Provider) {
    await signIn(providerSchema.parse(provider), { redirectTo: AFTER_SIGN_IN });
}
