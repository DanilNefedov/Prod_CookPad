import { type SxProps, type Theme } from "@mui/material";
import { RADIUS } from "@/shared/theme/tokens";

export const styles = {
    field: {
        position: "relative",
        display: "flex",
        alignItems: "center",
        gap: 1.75,
        width: "fit-content",
        borderRadius: RADIUS.field,
        fontWeight: "fontWeightMedium",
        cursor: "pointer",
        "& > span > span": { display: "block" },
        // The real input is invisible, so the field shows the focus for it
        "&:has(:focus-visible)": {
            outline: "3px solid",
            outlineColor: "border.focus",
            outlineOffset: 2,
        },
    },
    circle: {
        flex: "none",
        display: "grid",
        placeItems: "center",
        width: 52,
        height: 52,
        borderRadius: RADIUS.full,
        overflow: "hidden",
        bgcolor: "photo.yellow",
        color: "photo.text",
    },
    preview: { width: "100%", height: "100%", objectFit: "cover" },
    input: { position: "absolute", width: 1, height: 1, opacity: 0 },
} satisfies Record<string, SxProps<Theme>>;
