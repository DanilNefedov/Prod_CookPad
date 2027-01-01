import "server-only";
import { ERROR_STATUS, type ApiError, type ErrorCode } from "@/shared/contracts/error";

export class AppError extends Error {
    constructor(
        readonly code: ErrorCode,
        message: string,
        readonly fields?: ApiError["fields"],
        /** What really happened. Goes to the log only. */
        cause?: unknown,
    ) {
        super(message, { cause });
    }
}

export const notFound = (what: string) => new AppError("NOT_FOUND", `${what} not found`);
export const deleted = (what: string) => new AppError("DELETED", `${what} was deleted`);
export const conflict = (message: string) => new AppError("CONFLICT", message);

/** Turns any failure into one that is safe to show. Writes unexpected ones to the log. */
export function toAppError(error: unknown): AppError {
    if (error instanceof AppError) {
        if (error.cause) console.error(error.cause);
        return error;
    }
    if (isDuplicateKey(error)) return conflict("This already exists");

    console.error(error);
    return new AppError("SERVER_ERROR", "Something went wrong. Try again");
}

function isDuplicateKey(error: unknown) {
    return error instanceof Error && "code" in error && error.code === 11000;
}

export function errorResponse(error: unknown): Response {
    const { code, message, fields } = toAppError(error);
    const body: ApiError = { code, message, fields };

    return Response.json(body, { status: ERROR_STATUS[code] });
}
