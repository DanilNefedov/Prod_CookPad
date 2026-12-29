import { Box, Stack, Typography } from "@mui/material";
import { EmailSignInForm } from "@/features/auth/components/EmailSignInForm";
import { ProviderButtons } from "@/features/auth/components/ProviderButtons";
import { Logo } from "@/shared/ui/Logo";
import { TextLink } from "@/shared/ui/TextLink";
import { ThemeSwitch } from "@/shared/ui/ThemeSwitch";
import { styles } from "./LoginScreen.styles";
import { Plates } from "./Plates";

export function LoginScreen() {
    return (
        <Box component="main" sx={styles.screen}>
            <Plates />
            <Stack component="section" sx={styles.form}>
                <Stack direction="row" sx={styles.header}>
                    <Logo />
                    <ThemeSwitch />
                </Stack>
                <Typography variant="h1">Welcome back</Typography>
                <ProviderButtons />
                <EmailSignInForm />
                <TextLink href="/register" sx={styles.register}>
                    Create a new account
                </TextLink>
            </Stack>
        </Box>
    );
}
