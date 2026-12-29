import { Box, CircularProgress, Stack, Typography } from "@mui/material";
import { type Ref } from "react";
import { CheckIcon, CloseIcon, WarningIcon } from "./icons";
import { ActionIconButton } from "./ActionIconButton";
import { styles } from "./Message.styles";

type Status = "pending" | "success" | "error";
type Props = { status: Status; text: string; onClose?: () => void; ref?: Ref<HTMLDivElement> };

const icons = {
    pending: <CircularProgress size={24} color="inherit" />,
    success: <CheckIcon />,
    error: <WarningIcon />,
};

/** Pop-up about an action: in progress, done, failed. */
export function Message({ status, text, onClose, ref }: Props) {
    const isError = status === "error";

    return (
        <Stack
            ref={ref}
            direction="row"
            role={isError ? "alert" : "status"}
            sx={[styles.message, isError && styles.error]}
        >
            <Box sx={[styles.icon, styles[`${status}Icon`]]}>{icons[status]}</Box>
            <Typography variant="subtitle1" component="p" sx={{ flex: 1, minWidth: 0 }}>
                {text}
            </Typography>
            {onClose && (
                <ActionIconButton label="Close message" onClick={onClose} sx={styles.close}>
                    <CloseIcon />
                </ActionIconButton>
            )}
        </Stack>
    );
}
