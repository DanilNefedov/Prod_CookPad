"use client";

import { Alert, AlertTitle, Button, Paper, Skeleton, Stack, Typography } from "@mui/material";
import { Message } from "@/shared/ui/Message";
import { ScreenState } from "@/shared/ui/ScreenState";
import { GuideSection } from "./GuideSection";

const doNothing = () => {};

export function StatesSection() {
    return (
        <>
            <GuideSection title="Card">
                <Paper sx={{ p: 3 }}>
                    <Typography variant="h4">Village salad with feta</Typography>
                    <Typography color="textSecondary">Salad, 15 min</Typography>
                </Paper>
            </GuideSection>
            <GuideSection title="Messages">
                <Message status="pending" text="Adding to the list" />
                <Message status="success" text="Added to the list" />
                <Message status="error" text="Not added. No connection" onClose={doNothing} />
            </GuideSection>
            <GuideSection title="Error in a form">
                <Alert>
                    <AlertTitle>Wrong email or password</AlertTitle>
                    Check both and try again.
                </Alert>
            </GuideSection>
            <GuideSection title="Loading, empty, error">
                <Stack spacing={1.5}>
                    <Skeleton height={150} />
                    <Skeleton variant="text" height={20} width="80%" />
                    <Skeleton variant="text" height={16} width="50%" />
                </Stack>
                <ScreenState
                    title="No recipes yet"
                    text="Add your first one, it takes a couple of minutes"
                    action={<Button variant="contained">New recipe</Button>}
                />
                <ScreenState
                    title="Recipes did not load"
                    text="No connection. Check the internet and try again"
                    onRetry={doNothing}
                />
            </GuideSection>
        </>
    );
}
