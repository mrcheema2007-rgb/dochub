import { AuthCard } from "@/components/auth/auth-card";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen px-6 py-12">
      <div className="mx-auto grid min-h-[calc(100vh-6rem)] max-w-6xl place-items-center">
        <AuthCard
          eyebrow="Choose a new password"
          title="Set a new password"
          description="Complete your password reset with a secure new password."
        >
          <ResetPasswordForm />
        </AuthCard>
      </div>
    </div>
  );
}
