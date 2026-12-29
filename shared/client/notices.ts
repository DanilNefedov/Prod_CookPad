import { isFulfilled, isPending, isRejected, type Middleware } from "@reduxjs/toolkit";
import { closeSnackbar, enqueueSnackbar } from "notistack";
import { getErrorMessage } from "./error-message";

export type Notice = { pending?: string; success?: string; error: string };

/** Shows the messages of every mutation. Components never show them by hand. */
export function createNoticesMiddleware(notices: Record<string, Notice>): Middleware {
    return () => (next) => (action) => {
        const result = next(action);
        showNotice(notices, action);
        return result;
    };
}

function showNotice(notices: Record<string, Notice>, action: unknown) {
    if (!isPending(action) && !isFulfilled(action) && !isRejected(action)) return;

    const { arg, requestId } = action.meta as {
        arg?: { type?: string; endpointName?: string };
        requestId: string;
    };
    if (arg?.type !== "mutation" || !arg.endpointName) return;

    const notice = notices[arg.endpointName];
    if (!notice) return;

    if (isPending(action)) {
        if (notice.pending) enqueueSnackbar(notice.pending, { key: requestId, persist: true });
        return;
    }

    closeSnackbar(requestId);
    if (isFulfilled(action)) {
        if (notice.success) enqueueSnackbar(notice.success, { variant: "success" });
        return;
    }
    enqueueSnackbar(`${notice.error}. ${getErrorMessage(action.payload)}`, {
        variant: "error",
        persist: true,
    });
}
