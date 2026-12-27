'use client'

import { videoContainer } from "@/app/(main)/home/styles";
import { Box, SxProps, Theme } from "@mui/material";
import { getCldVideoUrl } from "next-cloudinary";



interface Props {
    publicId: string,
    sx?: SxProps<Theme>
}



// Muted looping clip without controls, so the native element is enough and no player script is needed
export function RecipeVideo({ publicId, sx }: Props) {
    return (
        <Box sx={[videoContainer, ...(Array.isArray(sx) ? sx : [sx])]}>
            <video
                src={getCldVideoUrl({ src: publicId, quality: "auto" })}
                autoPlay
                muted
                loop
                playsInline
                disableRemotePlayback
            />
        </Box>
    );
}
