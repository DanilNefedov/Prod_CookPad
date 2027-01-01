import { type PaletteOptions } from "@mui/material";

const INK = "#16302B";
const WHITE = "#FFFFFF";
const NIGHT = "#151618";
const SNOW = "#F2F0EB";

export const lightPalette: PaletteOptions = {
    primary: { main: "#D8371F", dark: "#C22E18", contrastText: WHITE },
    secondary: { main: INK, dark: "#40524B", contrastText: WHITE },
    error: { main: "#C22E18", dark: "#C22E18", light: "#FFE4DE", contrastText: WHITE },
    success: { main: "#23713A", contrastText: WHITE },
    background: { default: WHITE, paper: "#F3F6F1" },
    text: { primary: INK, secondary: "#55685F", disabled: "#55685F" },
    divider: "#DDE5DF",
    action: { disabled: "#55685F", disabledBackground: "#DDE5DF" },
    border: { field: "#C9D3CC", focus: "#2B6FD6", switchOff: "#8FA096" },
    photo: {
        yellow: "#FFD24A",
        pink: "#FFC2D1",
        green: "#BFE3C0",
        blue: "#B9DDF2",
        coral: "#F4846A",
        lilac: "#D9D3FA",
        text: INK,
    },
    panel: { main: INK, contrastText: WHITE },
};

export const darkPalette: PaletteOptions = {
    primary: { main: "#FF6F52", dark: "#FF8A70", contrastText: NIGHT },
    secondary: { main: SNOW, dark: "#CCCED3", contrastText: NIGHT },
    error: { main: "#FF8A70", dark: "#FF8A70", light: "#43241D", contrastText: NIGHT },
    success: { main: "#8EDB9B", contrastText: NIGHT },
    background: { default: NIGHT, paper: "#23252A" },
    text: { primary: SNOW, secondary: "#A6A9B0", disabled: "#A6A9B0" },
    divider: "#34373E",
    action: { disabled: "#A6A9B0", disabledBackground: "#34373E" },
    border: { field: "#4C505A", focus: "#9CC2FF", switchOff: "#7E828C" },
    photo: {
        yellow: "#F4C443",
        pink: "#F2AFC0",
        green: "#A9D6AC",
        blue: "#A3CDE6",
        coral: "#EE7F66",
        lilac: "#C6BEF2",
        text: INK,
    },
    panel: { main: "#2E3138", contrastText: SNOW },
};
