import { SvgIcon, type SvgIconProps } from "@mui/material";

type Props = SvgIconProps & {
    /** Filled means "on": a favourite recipe, a saved one. */
    filled?: boolean;
};

const createIcon = (path: string) =>
    function Icon({ filled = false, ...props }: Props) {
        return (
            <SvgIcon {...props}>
                <path
                    d={path}
                    fill={filled ? "currentColor" : "none"}
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </SvgIcon>
        );
    };

export const HomeIcon = createIcon("M4 11l8-7 8 7v9h-5v-6H9v6H4z");
export const PopularIcon = createIcon(
    "M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 1 1 2 2 2 3 2-2 2-5 1-8z",
);
export const AddIcon = createIcon("M12 5v14M5 12h14");
export const ListIcon = createIcon(
    "M9 6h11M9 12h11M9 18h11M4 6l1 1 1.5-2M4 12l1 1 1.5-2M4 18l1 1 1.5-2",
);
export const HeartIcon = createIcon(
    "M12 20S4 15 4 9a4.2 4.2 0 0 1 8-2 4.2 4.2 0 0 1 8 2c0 6-8 11-8 11z",
);
export const BookmarkIcon = createIcon("M6 4h12v16l-6-4-6 4z");
export const CommentIcon = createIcon("M4 5h16v11H10l-4 4v-4H4z");
export const ViewIcon = createIcon(
    "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
);
export const BoughtIcon = createIcon("M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0");
export const CalculatorIcon = createIcon(
    "M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01",
);
export const EditIcon = createIcon("M4 20l1-4L16 5l3 3L8 19z");
export const DeleteIcon = createIcon("M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13");
export const CheckIcon = createIcon("M5 12l5 5 9-10");
export const CloseIcon = createIcon("M6 6l12 12M18 6L6 18");
export const TimeIcon = createIcon("M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4l3 2");
export const MinusIcon = createIcon("M5 12h14");
export const StarIcon = createIcon("M12 4l2.4 5 5.6.7-4 3.8 1 5.5-5-2.7-5 2.7 1-5.5-4-3.8 5.6-.7z");
export const UploadIcon = createIcon("M12 16V5M7 10l5-5 5 5M5 19h14");
export const SendIcon = createIcon("M4 12l16-8-6 16-3-7z");
export const ExitIcon = createIcon("M10 4H5v16h5M9 12h11M16 8l4 4-4 4");
export const UpIcon = createIcon("M6 15l6-6 6 6");
export const DownIcon = createIcon("M6 9l6 6 6-6");
export const BackIcon = createIcon("M15 6l-6 6 6 6");
export const ForwardIcon = createIcon("M9 6l6 6-6 6");
export const SunIcon = createIcon(
    "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5",
);
export const MoonIcon = createIcon("M20 14A8.5 8.5 0 0 1 10 4a8.5 8.5 0 1 0 10 10z");
export const WarningIcon = createIcon("M12 4L2.5 20h19zM12 10v4M12 17h.01");
