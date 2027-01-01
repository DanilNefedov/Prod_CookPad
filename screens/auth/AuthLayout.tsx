import { Box, Stack, Typography } from "@mui/material";
import { type ReactNode } from "react";
import { Logo } from "@/shared/ui/Logo";
import { TextLink } from "@/shared/ui/TextLink";
import { ThemeSwitch } from "@/shared/ui/ThemeSwitch";
import { styles } from "./AuthLayout.styles";
import { Plates } from "./Plates";

type Props = {
    title: string;
    children: ReactNode;
    /** The way to the other form. */
    link: { href: string; text: string };
};

export function AuthLayout({ title, children, link }: Props) {
    return (
        <Box component="main" sx={styles.screen}>
            <Plates />
            <Stack component="section" sx={styles.form}>
                <Stack direction="row" sx={styles.header}>
                    <Logo />
                    <ThemeSwitch />
                </Stack>
                <Typography variant="h1">{title}</Typography>
                {children}
                <TextLink href={link.href} sx={styles.link}>
                    {link.text}
                </TextLink>
            </Stack>
        </Box>
    );
}
