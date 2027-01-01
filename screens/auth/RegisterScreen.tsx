import { RegisterForm } from "@/features/auth/components/RegisterForm";
import { AuthLayout } from "./AuthLayout";

export function RegisterScreen() {
    return (
        <AuthLayout
            title="Create your account"
            link={{ href: "/login", text: "I already have an account" }}
        >
            <RegisterForm />
        </AuthLayout>
    );
}
