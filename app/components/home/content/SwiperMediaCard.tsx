import { boxSlides, media } from "@/app/(main)/home/styles";
import { RecipeMedia } from "@/app/(main)/types";
import { Box, Skeleton } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { CldImage } from "next-cloudinary";
import { RecipeVideo } from "@/app/components/ui-helpers/RecipeVideo";




interface Props {
    el: RecipeMedia,
    name: string,
    priority: boolean

}

export default function SwiperMediaCard({ props }: { props: Props }) {
    const { el, name, priority } = props;
    const ref = useRef<HTMLDivElement | null>(null);
    const [isVisible, setIsVisible] = useState(false);


    useEffect(() => {
        const observer = new IntersectionObserver(
            entries => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        setIsVisible(true);
                        observer.disconnect();
                    }
                });
            },
            {
                rootMargin: '100px',
            }
        );

        if (ref.current) {
            observer.observe(ref.current);
        }

        return () => observer.disconnect();
    }, []);



    return (
        <Box ref={ref} sx={boxSlides}>
            {el.media_type === 'image' ? (
                <Box sx={{ position: "relative", aspectRatio: "9/16", width: "100%" }}>
                    <CldImage
                        alt={name}
                        src={el.media_url as string}
                        fill
                        crop="fill"
                        gravity="auto"
                        style={{ objectFit: "cover" }}
                        format="auto"
                        quality="auto:eco"
                        sizes="100%"
                        dpr="auto"
                        priority={priority}
                    />
                </Box>
            ) : isVisible ? (

                <RecipeVideo publicId={el.media_url as string} />
            ) : (
                <Skeleton variant="rectangular" sx={media} />
            )}
        </Box>
    )
} 