import { type ThemeOptions } from "@mui/material";
import { FONT, WEIGHT } from "./tokens";

const heading = { fontFamily: FONT.heading, fontWeight: WEIGHT.bold, letterSpacing: 0 };

export const typography: ThemeOptions["typography"] = {
    fontFamily: FONT.text,
    fontWeightMedium: WEIGHT.semibold,
    h1: {
        ...heading,
        fontSize: 32,
        lineHeight: 1.08,
        "@media (min-width: 900px)": { fontSize: 48 },
    },
    h2: { ...heading, fontSize: 32, lineHeight: 1.1 },
    h3: { ...heading, fontSize: 24, lineHeight: 1.2 },
    h4: { ...heading, fontSize: 20, lineHeight: 1.25 },
    subtitle1: { fontSize: 18, lineHeight: 1.4, fontWeight: WEIGHT.semibold, letterSpacing: 0 },
    body1: { fontSize: 16, lineHeight: 1.5, letterSpacing: 0 },
    body2: { fontSize: 14, lineHeight: 1.4, letterSpacing: 0 },
    button: {
        fontSize: 16,
        lineHeight: 1.25,
        fontWeight: WEIGHT.bold,
        letterSpacing: 0,
        textTransform: "none",
    },
};
