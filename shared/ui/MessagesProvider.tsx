"use client";

import { closeSnackbar, SnackbarProvider, type CustomContentProps } from "notistack";
import { type ReactNode, type Ref } from "react";
import { Message } from "./Message";

type ContentProps = CustomContentProps & { ref?: Ref<HTMLDivElement> };

const Components = {
    default: ({ message, ref }: ContentProps) => (
        <Message ref={ref} status="pending" text={String(message)} />
    ),
    success: ({ message, ref }: ContentProps) => (
        <Message ref={ref} status="success" text={String(message)} />
    ),
    error: ({ id, message, ref }: ContentProps) => (
        <Message
            ref={ref}
            status="error"
            text={String(message)}
            onClose={() => closeSnackbar(id)}
        />
    ),
};

export function MessagesProvider({ children }: { children: ReactNode }) {
    return (
        <SnackbarProvider
            maxSnack={2}
            autoHideDuration={5000}
            anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
            Components={Components}
        >
            {children}
        </SnackbarProvider>
    );
}
