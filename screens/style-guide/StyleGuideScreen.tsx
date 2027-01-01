import { Box, Stack, Typography } from "@mui/material";
import { ButtonsSection } from "./ButtonsSection";
import { ColorsSection } from "./ColorsSection";
import { FieldsSection } from "./FieldsSection";
import { IconsSection } from "./IconsSection";
import { StatesSection } from "./StatesSection";
import { TypeSection } from "./TypeSection";

/** Every shared part in both themes, side by side. */
export function StyleGuideScreen() {
    return (
        <Box
            sx={{
                display: "grid",
                gridTemplateColumns: { xs: "minmax(0, 1fr)", lg: "repeat(2, minmax(0, 1fr))" },
            }}
        >
            <Guide scheme="light" />
            <Guide scheme="dark" />
        </Box>
    );
}

function Guide({ scheme }: { scheme: "light" | "dark" }) {
    return (
        <Stack
            {...{ [`data-${scheme}`]: "" }}
            component="section"
            spacing={6}
            sx={{
                p: { xs: 2, md: 4 },
                bgcolor: "background.default",
                color: "text.primary",
                colorScheme: scheme,
            }}
        >
            <Typography variant="h1">
                {scheme === "light" ? "Light theme" : "Dark theme"}
            </Typography>
            <ColorsSection />
            <TypeSection />
            <ButtonsSection />
            <IconsSection />
            <FieldsSection />
            <StatesSection />
        </Stack>
    );
}
