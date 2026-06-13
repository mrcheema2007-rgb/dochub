import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { RegisterForm } from "@/components/auth/register-form";

export default function RegisterPage() {
  return (
    <div className="min-h-screen px-6 py-12">
      <div className="mx-auto grid min-h-[calc(100vh-6rem)] max-w-6xl place-items-center">
        <AuthCard
          eyebrow="Create account"
          title="Join Doctor Hub"
          description="Create a patient, doctor, or assistant account with email verification and role-based access."
          footer={
            <p className="text-sm text-slate-600">
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-cyan-700 underline-offset-4 hover:underline">
                Sign in
              </Link>
            </p>
          }
        >
          <RegisterForm />
        </AuthCard>
      </div>
    </div>
  );
}
