import { CircularProgress, type ButtonProps, type Components, type Theme } from "@mui/material";
import { RADIUS } from "../tokens";

const FILLED = ["primary", "secondary", "error", "success"] as const;

/** Looks of a button. "text" is a quiet button inside a card. */
function getButtonColors(theme: Theme, { variant, color = "primary" }: ButtonProps) {
    const { palette } = theme.vars;

    if (variant === "outlined") {
        return {
            base: {
                border: `2px solid ${palette.text.primary}`,
                backgroundColor: palette.background.default,
                color: palette.text.primary,
            },
            hover: { backgroundColor: palette.background.paper },
        };
    }
    const filled = FILLED.find((name) => name === color);
    if (variant === "contained" && filled) {
        const { main, dark, contrastText } = palette[filled];
        return {
            base: { backgroundColor: main, color: contrastText },
            hover: { backgroundColor: dark },
        };
    }
    return {
        base: { backgroundColor: palette.background.paper, color: palette.text.primary },
        hover: { backgroundColor: palette.divider },
    };
}

export const buttons: Components<Theme> = {
    MuiButtonBase: {
        defaultProps: { disableRipple: true },
        styleOverrides: {
            root: ({ theme }) => ({
                "&.Mui-focusVisible": {
                    outline: `3px solid ${theme.vars.palette.border.focus}`,
                    outlineOffset: 2,
                },
            }),
        },
    },
    MuiCircularProgress: { defaultProps: { disableShrink: true } },
    MuiButton: {
        defaultProps: {
            disableElevation: true,
            loadingPosition: "start",
            loadingIndicator: <CircularProgress size={18} thickness={6} color="inherit" />,
        },
        styleOverrides: {
            root: ({ theme, ownerState }) => {
                const { base, hover } = getButtonColors(theme, ownerState);
                const { divider, text } = theme.vars.palette;

                return {
                    minHeight: 48,
                    padding: "0 20px",
                    border: 0,
                    borderRadius: RADIUS.full,
                    whiteSpace: "nowrap",
                    ...(ownerState.size === "large" && { minHeight: 52, fontSize: 18 }),
                    ...base,
                    "&:hover": hover,
                    "&.Mui-disabled": ownerState.loading
                        ? base
                        : {
                              borderColor: "transparent",
                              backgroundColor: divider,
                              color: text.secondary,
                          },
                };
            },
            startIcon: { marginLeft: 0, marginRight: 8 },
            loadingIndicator: { left: 20, color: "inherit" },
        },
    },
    MuiIconButton: {
        styleOverrides: {
            root: ({ theme, ownerState }) => ({
                width: 44,
                height: 44,
                backgroundColor: theme.vars.palette.background.paper,
                color:
                    ownerState.color === "error"
                        ? theme.vars.palette.error.main
                        : theme.vars.palette.text.primary,
                "&:hover": { backgroundColor: theme.vars.palette.divider },
                '&[aria-pressed="true"]': {
                    backgroundColor: theme.vars.palette.text.primary,
                    color: theme.vars.palette.background.default,
                },
            }),
        },
    },
};
