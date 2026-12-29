import { Box, Stack } from "@mui/material";
import { SubmitButton } from "@/shared/ui/SubmitButton";
import { signInWithProvider } from "../actions";
import { type Provider } from "../schema";

const PROVIDERS: { id: Provider; name: string }[] = [
    { id: "google", name: "Google" },
    { id: "discord", name: "Discord" },
];

export function ProviderButtons() {
    return (
        <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1.25 }}>
            {PROVIDERS.map(({ id, name }) => (
                <Box
                    key={id}
                    component="form"
                    action={signInWithProvider.bind(null, id)}
                    sx={{ flex: "1 1 140px" }}
                >
                    <SubmitButton fullWidth variant="outlined">
                        {name}
                    </SubmitButton>
                </Box>
            ))}
        </Stack>
    );
}
