import { z } from "zod";

export const signInBodySchema = z.object({ email: z.string().min(1), password: z.string().min(1) });
export const providerSchema = z.enum(["google", "discord"]);

export type SignInBody = z.infer<typeof signInBodySchema>;
export type Provider = z.infer<typeof providerSchema>;
export type SignInError = "wrong-credentials" | "unavailable";
