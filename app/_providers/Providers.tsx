"use client";

import { CssBaseline, ThemeProvider } from "@mui/material";
import { useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { theme } from "@/shared/theme/theme";
import { MessagesProvider } from "@/shared/ui/MessagesProvider";
import { makeStore } from "./store";

export function Providers({ children }: { children: ReactNode }) {
    const [store] = useState(makeStore);

    return (
        <Provider store={store}>
            <ThemeProvider theme={theme} defaultMode="system">
                <CssBaseline enableColorScheme />
                <MessagesProvider>{children}</MessagesProvider>
            </ThemeProvider>
        </Provider>
    );
}
