"use client";

import { useColorScheme } from "@mui/material/styles";
import { ActionIconButton } from "./ActionIconButton";
import { MoonIcon, SunIcon } from "./icons";

/** Turns the dark theme on and off. Until the first click the theme follows the system. */
export function ThemeSwitch() {
    // Unknown on the server, so the icon appears together with the scripts
    const { colorScheme, setMode } = useColorScheme();
    const isDark = colorScheme === "dark";

    return (
        <ActionIconButton
            label={isDark ? "Light theme" : "Dark theme"}
            onClick={() => setMode(isDark ? "light" : "dark")}
        >
            {colorScheme && (isDark ? <SunIcon /> : <MoonIcon />)}
        </ActionIconButton>
    );
}
