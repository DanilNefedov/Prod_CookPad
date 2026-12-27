'use client'

import { mediaContainer } from "@/app/(main)/cook/styles";
import { RecipeVideo } from "@/app/components/ui-helpers/RecipeVideo";
import { RecipeMedia } from "@/app/(main)/types";
import { centerFlexBlock } from "@/app/styles";
import { Box } from "@mui/material";
import { CldImage } from "next-cloudinary";



interface Props { 
    el: RecipeMedia, 
    recipeName:string, 
    priority:boolean
}



export function MediaSlide({ el, recipeName, priority }: Props) {


    return (
        
        <Box sx={[centerFlexBlock, mediaContainer]}>
            {el.media_type === "image" ? (

                <CldImage
                    alt={recipeName}
                    style={{ objectFit: "cover" }}
                    format="auto"
                    sizes="100%"
                    quality="auto"
                    src={el.media_url as string}
                    loading={priority ? "eager" : "lazy"}
                    priority={priority}
                    fill
                />
            ) : (
                <RecipeVideo publicId={el.media_url as string} />
            )}
        </Box>
    );

}