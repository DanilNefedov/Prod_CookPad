import { Box, Checkbox, Switch, TextField } from "@mui/material";
import { GuideSection, Row } from "./GuideSection";

export function FieldsSection() {
    return (
        <GuideSection title="Fields">
            <Box
                sx={{
                    display: "grid",
                    gap: 2,
                    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                }}
            >
                <TextField label="Empty" placeholder="Ingredient" />
                <TextField label="Filled" defaultValue="Carrot" />
                <TextField
                    label="Wrong"
                    defaultValue="0"
                    error
                    helperText="Enter an amount above 0"
                />
                <TextField label="Disabled" defaultValue="Carrot" disabled />
                <TextField label="Long text" placeholder="How to cook it" multiline minRows={3} />
            </Box>
            <Row>
                <Checkbox slotProps={{ input: { "aria-label": "Carrot is bought" } }} />
                <Checkbox
                    defaultChecked
                    slotProps={{ input: { "aria-label": "Garlic is bought" } }}
                />
                <Switch slotProps={{ input: { "aria-label": "Show in Popular" } }} />
                <Switch
                    defaultChecked
                    slotProps={{ input: { "aria-label": "Shown in Popular" } }}
                />
            </Row>
        </GuideSection>
    );
}
