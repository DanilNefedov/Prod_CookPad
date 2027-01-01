import { Box } from "@mui/material";
import Image from "next/image";
import berryTart from "./plates/berry-tart.svg";
import ramen from "./plates/ramen.svg";
import salad from "./plates/salad.svg";
import { styles } from "./Plates.styles";

const PLATES = [
    { image: ramen, position: styles.ramen },
    { image: salad, position: styles.salad },
    { image: berryTart, position: styles.berryTart },
];

/** Decoration beside the form. */
export function Plates() {
    return (
        <Box component="section" aria-hidden sx={styles.table}>
            {PLATES.map(({ image, position }) => (
                <Box key={image.src} sx={[styles.plate, position]}>
                    <Image src={image} alt="" loading="eager" />
                </Box>
            ))}
        </Box>
    );
}
