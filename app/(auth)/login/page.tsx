import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <div className="min-h-screen px-6 py-12">
      <div className="mx-auto grid min-h-[calc(100vh-6rem)] max-w-6xl place-items-center">
        <AuthCard
          eyebrow="Welcome back"
          title="Sign in to Doctor Hub"
          description="Secure access for patients, doctors, and assistants. Your dashboard opens based on the role saved in your account."
          footer={
            <div className="space-y-3 text-sm text-slate-600">
              <p>
                New to Doctor Hub?{" "}
                <Link href="/register" className="font-medium text-cyan-700 underline-offset-4 hover:underline">
                  Create an account
                </Link>
              </p>
              <p>
                Forgot your password?{" "}
                <Link href="/forgot-password" className="font-medium text-cyan-700 underline-offset-4 hover:underline">
                  Reset it here
                </Link>
              </p>
            </div>
          }
        >
          <LoginForm />
        </AuthCard>
      </div>
    </div>
  );
}
