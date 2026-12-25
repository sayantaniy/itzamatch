import { Suspense } from "react";
import { AuthPending } from "@/components/auth/AuthPending";
import LoginRoute from "@/components/auth/LoginRoute";
import { AuthLayout } from "@/layouts/AuthLayout";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <AuthLayout>
          <section className="auth-card">
            <AuthPending message="Preparing your sign-in…" />
          </section>
        </AuthLayout>
      }
    >
      <LoginRoute />
    </Suspense>
  );
}
