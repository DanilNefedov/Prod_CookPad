import { notFound } from "next/navigation";
import { StyleGuideScreen } from "@/screens/style-guide/StyleGuideScreen";

// For development only, visitors of the public site must not see it
export default function StyleGuidePage() {
    if (process.env.NODE_ENV === "production") notFound();

    return <StyleGuideScreen />;
}
