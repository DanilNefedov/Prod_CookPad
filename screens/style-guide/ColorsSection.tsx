import { Box, Typography } from "@mui/material";
import { RADIUS } from "@/shared/theme/tokens";
import { GuideSection } from "./GuideSection";

const COLORS = [
    "background.default",
    "background.paper",
    "divider",
    "border.field",
    "text.primary",
    "text.secondary",
    "primary.main",
    "primary.dark",
    "error.light",
    "success.main",
    "border.focus",
    "panel.main",
    "photo.yellow",
    "photo.pink",
    "photo.green",
    "photo.blue",
    "photo.coral",
    "photo.lilac",
];

export function ColorsSection() {
    return (
        <GuideSection title="Colours">
            <Box
                sx={{
                    display: "grid",
                    gap: 1.5,
                    gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
                }}
            >
                {COLORS.map((color) => (
                    <Box key={color}>
                        <Box
                            sx={{
                                height: 64,
                                border: 1,
                                borderColor: "divider",
                                borderRadius: RADIUS.card,
                                bgcolor: color,
                            }}
                        />
                        <Typography variant="body2" color="textSecondary">
                            {color}
                        </Typography>
                    </Box>
                ))}
            </Box>
        </GuideSection>
    );
}
