"use client";

import { Box, FormHelperText, Typography } from "@mui/material";
import { useId, useState, type ChangeEvent } from "react";
import { UploadIcon } from "@/shared/ui/icons";
import { AVATAR_EXTENSIONS } from "../schema";
import { styles } from "./AvatarField.styles";

type Props = { error?: string; onChange: (file: File) => void };

export function AvatarField({ error, onChange }: Props) {
    const hintId = useId();
    const [preview, setPreview] = useState<string>();

    function handleChange({ target }: ChangeEvent<HTMLInputElement>) {
        const file = target.files?.[0];
        // Closing the file window keeps the picture chosen before
        if (!file) return;

        setPreview(URL.createObjectURL(file));
        onChange(file);
    }

    return (
        <div>
            <Box component="label" sx={styles.field}>
                <Box sx={styles.circle}>
                    {preview ? (
                        <Box
                            component="img"
                            src={preview}
                            alt="Chosen avatar"
                            onLoad={() => URL.revokeObjectURL(preview)}
                            sx={styles.preview}
                        />
                    ) : (
                        <UploadIcon />
                    )}
                </Box>
                <span>
                    Upload avatar
                    <Typography id={hintId} variant="body2" color="textSecondary" component="span">
                        JPG, PNG or SVG, up to 1 MB
                    </Typography>
                </span>
                <Box
                    component="input"
                    type="file"
                    accept={AVATAR_EXTENSIONS}
                    aria-describedby={hintId}
                    aria-invalid={Boolean(error)}
                    onChange={handleChange}
                    sx={styles.input}
                />
            </Box>
            {error && <FormHelperText error>{error}</FormHelperText>}
        </div>
    );
}
