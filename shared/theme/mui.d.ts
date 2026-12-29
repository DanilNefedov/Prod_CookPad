import "@mui/material/styles";
import "@mui/material/themeCssVarsAugmentation";

type BorderColors = { field: string; focus: string; switchOff: string };
type PanelColors = { main: string; contrastText: string };
type PhotoColors = Record<
    "yellow" | "pink" | "green" | "blue" | "coral" | "lilac" | "text",
    string
>;

declare module "@mui/material/styles" {
    interface Palette {
        border: BorderColors;
        photo: PhotoColors;
        panel: PanelColors;
    }

    interface PaletteOptions {
        border?: BorderColors;
        photo?: PhotoColors;
        panel?: PanelColors;
    }
}
