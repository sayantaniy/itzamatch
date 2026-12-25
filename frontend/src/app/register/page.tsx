import { Suspense } from "react";
import { AuthPending } from "@/components/auth/AuthPending";
import RegisterRoute from "@/components/auth/RegisterRoute";
import { AuthLayout } from "@/layouts/AuthLayout";

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <AuthLayout>
          <section className="auth-card">
            <AuthPending message="Preparing your account…" />
          </section>
        </AuthLayout>
      }
    >
      <RegisterRoute />
    </Suspense>
  );
}
