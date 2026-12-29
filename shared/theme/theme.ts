import { createTheme } from "@mui/material/styles";
import { alerts } from "./components/alerts";
import { buttons } from "./components/buttons";
import { inputs } from "./components/inputs";
import { surfaces } from "./components/surfaces";
import { darkPalette, lightPalette } from "./palette";
import { RADIUS } from "./tokens";
import { typography } from "./typography";

export const theme = createTheme({
    cssVariables: { colorSchemeSelector: "data" },
    colorSchemes: { light: { palette: lightPalette }, dark: { palette: darkPalette } },
    shape: { borderRadius: parseInt(RADIUS.field) },
    typography,
    components: { ...surfaces, ...buttons, ...inputs, ...alerts },
});
