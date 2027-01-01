import { Typography } from "@mui/material";
import { GuideSection } from "./GuideSection";

export function TypeSection() {
    return (
        <GuideSection title="Text">
            <Typography variant="h1" component="p">
                My recipes
            </Typography>
            <Typography variant="h2" component="p">
                Roasted tomato soup
            </Typography>
            <Typography variant="h3" component="p">
                Ingredients
            </Typography>
            <Typography variant="h4" component="p">
                Village salad with feta
            </Typography>
            <Typography variant="subtitle1" component="p">
                Carrot, 1.2 kg
            </Typography>
            <Typography>
                Oven-roasted tomatoes, a whole head of garlic and a swirl of cream.
            </Typography>
            <Typography variant="body2" color="textSecondary">
                JPG, PNG or SVG, up to 1 MB
            </Typography>
        </GuideSection>
    );
}
