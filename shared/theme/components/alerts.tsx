import { type Components, type Theme } from "@mui/material";
import { WarningIcon } from "@/shared/ui/icons";
import { RADIUS, WEIGHT } from "../tokens";

/** Error that stays inside a form. Pop-ups are in shared/ui/Message. */
export const alerts: Components<Theme> = {
    MuiAlert: {
        defaultProps: { severity: "error", iconMapping: { error: <WarningIcon /> } },
        styleOverrides: {
            root: ({ theme }) => ({
                alignItems: "center",
                gap: 12,
                padding: "14px 16px",
                borderRadius: RADIUS.card,
                backgroundColor: theme.vars.palette.error.light,
                color: theme.vars.palette.text.primary,
                fontSize: 16,
                lineHeight: 1.5,
            }),
            icon: ({ theme }) => ({
                margin: 0,
                padding: 0,
                opacity: 1,
                "&&": { color: theme.vars.palette.error.main },
            }),
            message: { padding: 0 },
        },
    },
    MuiAlertTitle: {
        styleOverrides: {
            root: { margin: 0, fontSize: 16, lineHeight: 1.5, fontWeight: WEIGHT.bold },
        },
    },
};
