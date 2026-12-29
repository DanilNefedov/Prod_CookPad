import { apiErrorSchema } from "@/shared/contracts/error";

const NO_CONNECTION = "No connection. Check the internet and try again";

/** Text to show for any failed request. */
export function getErrorMessage(error: unknown): string {
    const data = typeof error === "object" && error && "data" in error ? error.data : undefined;
    const parsed = apiErrorSchema.safeParse(data);

    return parsed.success ? parsed.data.message : NO_CONNECTION;
}
