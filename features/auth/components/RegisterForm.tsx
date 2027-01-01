"use client";

import { Alert, AlertTitle, Stack, TextField } from "@mui/material";
import { unstable_rethrow } from "next/navigation";
import { useState } from "react";
import { SubmitButton } from "@/shared/ui/SubmitButton";
import { registerWithEmail } from "../actions";
import { getRegisterErrors } from "../lib";
import { PASSWORD_RULE, type RegisterBody, type RegisterErrors } from "../schema";
import { AvatarField } from "./AvatarField";

const NO_ANSWER = "Check the internet and try again in a minute.";

export function RegisterForm() {
    const [body, setBody] = useState<RegisterBody>({ name: "", email: "", password: "" });
    const [errors, setErrors] = useState<RegisterErrors>({});

    function handleChange(change: Partial<RegisterBody>) {
        setBody({ ...body, ...change });
        const [field] = Object.keys(change);
        setErrors({ ...errors, [field]: undefined, form: undefined });
    }

    async function handleSubmit() {
        try {
            setErrors(getRegisterErrors(body) ?? (await registerWithEmail(body)));
        } catch (thrown) {
            // A redirect to the home page is thrown too
            unstable_rethrow(thrown);
            setErrors({ form: NO_ANSWER });
        }
    }

    return (
        <Stack component="form" noValidate action={handleSubmit} sx={{ gap: 2.75 }}>
            <Stack sx={{ gap: 1.75 }}>
                <TextField
                    label="Your name"
                    name="name"
                    autoComplete="name"
                    value={body.name}
                    error={Boolean(errors.name)}
                    helperText={errors.name}
                    onChange={({ target }) => handleChange({ name: target.value })}
                />
                <TextField
                    label="Email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={body.email}
                    error={Boolean(errors.email)}
                    helperText={errors.email}
                    onChange={({ target }) => handleChange({ email: target.value })}
                />
                <TextField
                    label="Password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    value={body.password}
                    error={Boolean(errors.password)}
                    helperText={PASSWORD_RULE}
                    onChange={({ target }) => handleChange({ password: target.value })}
                />
                <AvatarField
                    error={errors.avatar}
                    onChange={(avatar) => handleChange({ avatar })}
                />
            </Stack>
            {errors.form && (
                <Alert severity="error">
                    <AlertTitle>Could not create the account</AlertTitle>
                    {errors.form}
                </Alert>
            )}
            <SubmitButton variant="contained" size="large">
                Create account
            </SubmitButton>
        </Stack>
    );
}
