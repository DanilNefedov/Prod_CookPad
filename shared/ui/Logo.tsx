import { Stack, SvgIcon, Typography } from "@mui/material";

export function Logo() {
    return (
        <Stack direction="row" sx={{ alignItems: "center", gap: 1.25 }}>
            <SvgIcon viewBox="0 0 34 34" sx={{ fontSize: 34 }}>
                <SvgIcon component="g" color="primary">
                    <path d="M5 14H29V22A8 8 0 0 1 21 30H13A8 8 0 0 1 5 22Z" />
                    <path d="M1 16H5M29 16H33" {...STROKE} />
                </SvgIcon>
                <path d="M7 10H27M17 8V5" {...STROKE} />
            </SvgIcon>
            <Typography variant="h4" component="span">
                CookPad
            </Typography>
        </Stack>
    );
}

const STROKE = { stroke: "currentColor", strokeWidth: 4, strokeLinecap: "round" } as const;
