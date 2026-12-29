import { type SxProps, type Theme } from "@mui/material";
import { RADIUS } from "@/shared/theme/tokens";

export const styles = {
    message: {
        alignItems: "center",
        gap: 1.5,
        width: { xs: "100%", sm: 420 },
        p: 1.5,
        borderRadius: RADIUS.panel,
        bgcolor: "panel.main",
        color: "panel.contrastText",
    },
    error: { bgcolor: "error.main", color: "error.contrastText" },
    icon: {
        flex: "none",
        display: "grid",
        placeItems: "center",
        width: 48,
        height: 48,
        borderRadius: RADIUS.card,
        color: "photo.text",
    },
    pendingIcon: { bgcolor: "photo.yellow" },
    successIcon: { bgcolor: "photo.green" },
    errorIcon: { bgcolor: "error.contrastText", color: "error.main" },
    close: { bgcolor: "transparent", color: "inherit" },
} satisfies Record<string, SxProps<Theme>>;
