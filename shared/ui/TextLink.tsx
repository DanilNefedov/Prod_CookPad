"use client";

import { Link, type LinkProps } from "@mui/material";
import NextLink from "next/link";

type Props = Omit<LinkProps<typeof NextLink>, "component">;

/** Link inside the site. Client side, because a server component cannot pass the Next link to MUI. */
export function TextLink(props: Props) {
    return <Link component={NextLink} {...props} />;
}
