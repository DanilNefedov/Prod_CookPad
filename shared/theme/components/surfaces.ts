import { type Components, type Theme } from "@mui/material";
import { RADIUS } from "../tokens";

export const surfaces: Components<Theme> = {
    MuiCssBaseline: {
        styleOverrides: (theme) => ({
            ":focus-visible": {
                outline: `3px solid ${theme.vars.palette.border.focus}`,
                outlineOffset: 2,
            },
            "@media (prefers-reduced-motion: reduce)": {
                "*, *::before, *::after": { transitionDuration: "0.01ms !important" },
            },
        }),
    },
    MuiLink: {
        defaultProps: { color: "textPrimary", underline: "always" },
        styleOverrides: { root: { textDecorationColor: "currentColor" } },
    },
    // Cards and panels
    MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: { root: { borderRadius: RADIUS.panel, backgroundImage: "none" } },
    },
    MuiSkeleton: {
        defaultProps: { variant: "rounded" },
        styleOverrides: {
            root: ({ theme }) => ({ backgroundColor: theme.vars.palette.divider }),
            rounded: { borderRadius: RADIUS.panel },
            text: { borderRadius: RADIUS.full, transform: "none" },
        },
    },
};
