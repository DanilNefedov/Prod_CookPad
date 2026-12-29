import { type Components, type Theme } from "@mui/material";
import { BoughtIcon, EmptyCheckIcon } from "../check-icons";
import { RADIUS, WEIGHT } from "../tokens";

export const inputs: Components<Theme> = {
    MuiTextField: { defaultProps: { fullWidth: true } },
    // The label stands above the field and does not move
    MuiInputLabel: {
        defaultProps: { shrink: true },
        styleOverrides: {
            root: ({ theme }) => ({
                position: "static",
                transform: "none",
                marginBottom: 6,
                fontWeight: WEIGHT.semibold,
                color: theme.vars.palette.text.primary,
                "&.Mui-focused, &.Mui-error, &.Mui-disabled": {
                    color: theme.vars.palette.text.primary,
                },
            }),
        },
    },
    MuiOutlinedInput: {
        defaultProps: { notched: false },
        styleOverrides: {
            root: ({ theme }) => {
                const line = "& .MuiOutlinedInput-notchedOutline";
                const { border, error, background, text } = theme.vars.palette;

                return {
                    minHeight: 48,
                    borderRadius: RADIUS.field,
                    backgroundColor: background.default,
                    [line]: {
                        border: `2px solid ${border.field}`,
                        inset: 0,
                        legend: { display: "none" },
                    },
                    [`&:hover:not(.Mui-disabled, .Mui-error) ${line.slice(2)}`]: {
                        borderColor: border.field,
                    },
                    "&.Mui-focused": {
                        outline: `3px solid ${border.focus}`,
                        outlineOffset: 2,
                        [line]: { border: `2px solid ${border.field}` },
                    },
                    [`&.Mui-error ${line.slice(2)}`]: { borderColor: error.main },
                    "&.Mui-disabled": {
                        backgroundColor: background.paper,
                        [line]: { borderColor: "transparent" },
                        "& input": { WebkitTextFillColor: text.secondary },
                    },
                    "& input::placeholder, & textarea::placeholder": {
                        color: text.secondary,
                        opacity: 1,
                    },
                };
            },
            input: { padding: "10px 16px" },
            multiline: { padding: 0 },
        },
    },
    MuiFormHelperText: {
        styleOverrides: { root: { margin: "6px 0 0", fontSize: 14, lineHeight: 1.4 } },
    },
    MuiCheckbox: {
        defaultProps: { icon: <EmptyCheckIcon />, checkedIcon: <BoughtIcon />, color: "success" },
        styleOverrides: {
            root: ({ theme }) => ({
                width: 44,
                height: 44,
                padding: 0,
                border: `2px solid ${theme.vars.palette.border.field}`,
                backgroundColor: theme.vars.palette.background.default,
                "&.Mui-checked": {
                    borderColor: theme.vars.palette.success.main,
                    backgroundColor: theme.vars.palette.success.main,
                    color: theme.vars.palette.success.contrastText,
                },
            }),
        },
    },
    MuiSwitch: {
        styleOverrides: {
            root: { width: 64, height: 36, padding: 0, overflow: "visible" },
            switchBase: ({ theme }) => ({
                padding: 4,
                color: "#FFFFFF",
                "&.Mui-focusVisible": { outline: "none" },
                "&.Mui-focusVisible + .MuiSwitch-track": {
                    outline: `3px solid ${theme.vars.palette.border.focus}`,
                    outlineOffset: 2,
                },
                "&.Mui-checked": {
                    transform: "translateX(28px)",
                    color: theme.vars.palette.success.contrastText,
                },
                "&.Mui-checked + .MuiSwitch-track": {
                    opacity: 1,
                    backgroundColor: theme.vars.palette.success.main,
                },
            }),
            thumb: { width: 28, height: 28, boxShadow: "none" },
            track: ({ theme }) => ({
                opacity: 1,
                borderRadius: RADIUS.full,
                backgroundColor: theme.vars.palette.border.switchOff,
            }),
        },
    },
};
