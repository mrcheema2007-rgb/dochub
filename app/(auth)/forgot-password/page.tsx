import { AuthCard } from "@/components/auth/auth-card";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen px-6 py-12">
      <div className="mx-auto grid min-h-[calc(100vh-6rem)] max-w-6xl place-items-center">
        <AuthCard
          eyebrow="Password recovery"
          title="Reset your password"
          description="We’ll send a recovery link to your verified email address."
        >
          <ForgotPasswordForm />
        </AuthCard>
      </div>
    </div>
  );
}
