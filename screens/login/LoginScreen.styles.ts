import { type SxProps, type Theme } from "@mui/material";

export const styles = {
    screen: { display: "flex", flexWrap: "wrap", minHeight: "100vh" },
    form: {
        flex: "1 1 min(100%, 400px)",
        minWidth: 0,
        justifyContent: "center",
        gap: 2.75,
        p: "clamp(24px, 4vw, 64px)",
    },
    header: { justifyContent: "space-between", alignItems: "center" },
    register: {
        display: "grid",
        placeItems: "center",
        alignSelf: "center",
        minHeight: 44,
        fontWeight: "fontWeightMedium",
        textUnderlineOffset: "4px",
    },
} satisfies Record<string, SxProps<Theme>>;
