import { type SxProps, type Theme } from "@mui/material";
import { RADIUS } from "@/shared/theme/tokens";

// A function of the theme cannot be passed from a server component
const DARK = "[data-dark] &";

export const styles = {
    table: {
        // On a phone the form must be seen without scrolling
        display: { xs: "none", md: "block" },
        position: "relative",
        flex: "1.35 1 min(100%, 480px)",
        minWidth: 0,
        minHeight: 300,
        overflow: "hidden",
        bgcolor: "photo.pink",
        [DARK]: { bgcolor: "background.paper" },
    },
    plate: {
        position: "absolute",
        // Shadow under the plate
        "&::before": {
            content: '""',
            position: "absolute",
            top: "11%",
            left: "9%",
            width: "88%",
            height: "88%",
            borderRadius: RADIUS.full,
            bgcolor: "photo.text",
            opacity: 0.16,
        },
        [`${DARK}::before`]: { bgcolor: "common.black", opacity: 0.3 },
        "& img": { position: "relative", display: "block", width: "100%", height: "auto" },
    },
    ramen: { width: "78%", top: "-8%", left: "-10%" },
    salad: { width: "66%", top: "24%", right: "-12%" },
    berryTart: { width: "50%", bottom: "-14%", left: "8%" },
} satisfies Record<string, SxProps<Theme>>;
