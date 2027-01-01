import { z } from "zod";

const AVATAR_TYPES = ["image/jpeg", "image/png", "image/svg+xml"] as const;
const MAX_AVATAR_SIZE = 1024 * 1024;

export const AVATAR_EXTENSIONS = ".jpg,.png,.svg";
export const PASSWORD_RULE = "4 to 8 characters, with a capital letter and a number.";

export const signInBodySchema = z.object({ email: z.string().min(1), password: z.string().min(1) });
export const providerSchema = z.enum(["google", "discord"]);

export const registerBodySchema = z.strictObject({
    name: z
        .string()
        .trim()
        .regex(/^[A-Za-z0-9 ]{1,15}$/, "Latin letters and numbers, up to 15 characters."),
    email: z
        .string()
        .trim()
        .regex(
            /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,
            "Enter an email like name@example.com.",
        ),
    password: z.string().regex(/^(?=.*[A-Z])(?=.*\d)[A-Za-z\d]{4,8}$/, PASSWORD_RULE),
    avatar: z
        .file()
        .max(MAX_AVATAR_SIZE, "The picture is larger than 1 MB. Choose a smaller one.")
        .mime([...AVATAR_TYPES], "Choose a JPG, PNG or SVG picture.")
        .optional(),
});

export type SignInBody = z.infer<typeof signInBodySchema>;
export type Provider = z.infer<typeof providerSchema>;
export type SignInError = "wrong-credentials" | "unavailable";

export type RegisterBody = z.infer<typeof registerBodySchema>;
/** Text for each wrong field. "form" means that the account was not created for another reason. */
export type RegisterErrors = Partial<Record<keyof RegisterBody | "form", string>>;
