import { Button, Paper, Stack, Typography } from "@mui/material";
import { type ReactNode } from "react";

type Props = {
    title: string;
    text?: string;
    image?: ReactNode;
    /** What to do next: a button or a link. */
    action?: ReactNode;
    /** Shows "Try again" and tells screen readers that this is an error. */
    onRetry?: () => void;
};

/** Empty screen or a screen that did not load. */
export function ScreenState({ title, text, image, action, onRetry }: Props) {
    return (
        <Paper role={onRetry && "alert"} sx={{ p: 3 }}>
            <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={3}
                sx={{ alignItems: "center" }}
            >
                {image}
                <Stack spacing={1.5} sx={{ alignItems: { xs: "center", sm: "flex-start" } }}>
                    <Typography variant="h3" component="h2">
                        {title}
                    </Typography>
                    {text && <Typography color="textSecondary">{text}</Typography>}
                    {action}
                    {onRetry && (
                        <Button variant="contained" onClick={onRetry}>
                            Try again
                        </Button>
                    )}
                </Stack>
            </Stack>
        </Paper>
    );
}
