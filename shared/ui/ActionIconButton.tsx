import { IconButton, Tooltip, type IconButtonProps } from "@mui/material";

type Props = Omit<IconButtonProps, "aria-label" | "title"> & {
    /** What the button does and to what: "Delete Carrot". */
    label: string;
    /** For buttons that switch something on and off. */
    isOn?: boolean;
};

export function ActionIconButton({ label, isOn, ...props }: Props) {
    return (
        <Tooltip title={label}>
            {/* A disabled button sends no events, so the tooltip listens to the wrapper */}
            <span>
                <IconButton aria-label={label} aria-pressed={isOn} {...props} />
            </span>
        </Tooltip>
    );
}
