import { EmailSignInForm } from "@/features/auth/components/EmailSignInForm";
import { ProviderButtons } from "@/features/auth/components/ProviderButtons";
import { AuthLayout } from "./AuthLayout";

export function LoginScreen() {
    return (
        <AuthLayout title="Welcome back" link={{ href: "/register", text: "Create a new account" }}>
            <ProviderButtons />
            <EmailSignInForm />
        </AuthLayout>
    );
}
