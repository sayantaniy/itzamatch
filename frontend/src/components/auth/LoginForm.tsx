"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthFeedback } from "@/components/auth/AuthFeedback";
import { AuthField } from "@/components/auth/AuthField";
import { AuthPending } from "@/components/auth/AuthPending";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { AuthLayout } from "@/layouts/AuthLayout";
import { routes } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";

type LoginFormProps = {
  isRegistered: boolean;
  nextPath: string;
};

export default function LoginForm({
  isRegistered,
  nextPath,
}: LoginFormProps) {
  const { status, user, error, login, clearError } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated" && user) router.replace(nextPath);
  }, [status, user, nextPath, router]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    clearError();
    setIsSubmitting(true);
    try {
      await login(email.trim(), password);
      router.replace(nextPath);
      router.refresh();
    } catch (loginError) {
      setFormError(
        loginError instanceof Error
          ? loginError.message
          : "Unable to sign in. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const registrationHref = `${routes.register}?next=${encodeURIComponent(nextPath)}`;

  return (
    <AuthLayout>
      {status === "loading" || user ? (
        <section className="auth-card">
          <AuthPending message="Checking your session…" />
        </section>
      ) : (
        <section className="auth-card" aria-labelledby="login-title">
          <div className="auth-card-heading">
            <p className="eyebrow">Your next chapter starts here</p>
            <h1 id="login-title">Welcome back</h1>
            <p>Sign in to continue with ItzAmatch.</p>
          </div>

          {isRegistered && (
            <AuthFeedback tone="success">
              Your account is ready. Sign in to continue.
            </AuthFeedback>
          )}
          {(formError || error) && (
            <AuthFeedback>{formError || error}</AuthFeedback>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            <AuthField
              id="email"
              label="Email address"
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <AuthField
              id="password"
              label="Password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <button
              className="auth-submit"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <div className="auth-divider">
            <span />
            <span>or</span>
            <span />
          </div>
          <GoogleSignInButton nextPath={nextPath} />

          <p className="auth-switch">
            New to ItzAmatch? <Link href={registrationHref}>Create an account</Link>
          </p>
        </section>
      )}
    </AuthLayout>
  );
}
