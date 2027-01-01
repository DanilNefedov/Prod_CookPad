"use client";

import { Button, type ButtonProps } from "@mui/material";
import { useFormStatus } from "react-dom";

/** Sends the form around it and shows that the answer is on the way. */
export function SubmitButton(props: Omit<ButtonProps, "type" | "loading">) {
    const { pending } = useFormStatus();

    return <Button type="submit" loading={pending} {...props} />;
}
