"use client";

import { Alert, AlertTitle, Stack, TextField } from "@mui/material";
import { unstable_rethrow } from "next/navigation";
import { useState } from "react";
import { SubmitButton } from "@/shared/ui/SubmitButton";
import { signInWithEmail } from "../actions";
import { type SignInError } from "../schema";

const ERRORS: Record<SignInError, { title: string; text: string }> = {
    "wrong-credentials": {
        title: "Wrong email or password",
        text: "Check both and try again.",
    },
    unavailable: {
        title: "Could not sign in",
        text: "Check the internet and try again in a minute.",
    },
};

export function EmailSignInForm() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<SignInError>();

    async function handleSubmit() {
        try {
            setError(await signInWithEmail({ email, password }));
        } catch (thrown) {
            // A redirect to the home page is thrown too
            unstable_rethrow(thrown);
            setError("unavailable");
        }
    }

    return (
        <Stack component="form" action={handleSubmit} sx={{ gap: 2.75 }}>
            <Stack sx={{ gap: 1.75 }} onChange={() => setError(undefined)}>
                <TextField
                    label="Email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={({ target }) => setEmail(target.value)}
                />
                <TextField
                    label="Password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={({ target }) => setPassword(target.value)}
                />
            </Stack>
            {error && (
                <Alert severity="error">
                    <AlertTitle>{ERRORS[error].title}</AlertTitle>
                    {ERRORS[error].text}
                </Alert>
            )}
            <SubmitButton variant="contained" size="large">
                Sign in
            </SubmitButton>
        </Stack>
    );
}
