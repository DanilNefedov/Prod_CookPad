import { Stack, Typography } from "@mui/material";
import { type ReactNode } from "react";

type Props = { title: string; children: ReactNode };

export function GuideSection({ title, children }: Props) {
    return (
        <Stack spacing={2}>
            <Typography variant="h3" component="h2">
                {title}
            </Typography>
            {children}
        </Stack>
    );
}

export function Row({ children }: { children: ReactNode }) {
    return (
        <Stack
            direction="row"
            useFlexGap
            spacing={1.5}
            sx={{ flexWrap: "wrap", alignItems: "center" }}
        >
            {children}
        </Stack>
    );
}
