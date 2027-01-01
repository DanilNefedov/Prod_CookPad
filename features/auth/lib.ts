import { registerBodySchema, type RegisterBody, type RegisterErrors } from "./schema";

/** Text for every wrong field, or nothing when all of them are right. */
export function getRegisterErrors(body: RegisterBody): RegisterErrors | undefined {
    const { error } = registerBodySchema.safeParse(body);
    if (!error) return undefined;

    const errors: RegisterErrors = {};
    for (const { path, message } of error.issues) {
        const field = (path[0] ?? "form") as keyof RegisterErrors;
        errors[field] ??= message;
    }
    return errors;
}
