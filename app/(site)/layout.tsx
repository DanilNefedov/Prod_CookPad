import { InitColorSchemeScript } from "@mui/material";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { Geologica, Onest } from "next/font/google";
import { type ReactNode } from "react";
import { Providers } from "@/app/_providers/Providers";

const heading = Geologica({ subsets: ["latin", "cyrillic"], variable: "--font-heading" });
const text = Onest({ subsets: ["latin", "cyrillic"], variable: "--font-text" });

export const metadata = {
    title: "CookPad",
    description: "CookPad is a recipe sharing platform",
};

export default function SiteLayout({ children }: { children: ReactNode }) {
    return (
        // The script below sets the colour scheme before React starts
        <html lang="en" className={`${heading.variable} ${text.variable}`} suppressHydrationWarning>
            <body>
                <InitColorSchemeScript attribute="data" defaultMode="system" />
                <AppRouterCacheProvider>
                    <Providers>{children}</Providers>
                </AppRouterCacheProvider>
            </body>
        </html>
    );
}
