import { Container } from "@mui/material";
import { layoutAuth } from "./styles";
import { centerFlexBlock } from "../styles";
import OldRootLayout, { metadata } from "@/app/components/OldRootLayout";

export { metadata };




export default function RootLayout({ children }: Readonly<{ children: React.ReactNode; }>) {
  return (
    <OldRootLayout>
    <Container component="main" maxWidth="xs"sx={[layoutAuth, centerFlexBlock]}>
      { children }
    </Container>
    </OldRootLayout>
  );
}
