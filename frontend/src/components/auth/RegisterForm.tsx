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

type RegisterFormProps = {
  nextPath: string;
};

export default function RegisterForm({ nextPath }: RegisterFormProps) {
  const { status, user, error, register, clearError } = useAuth();
  const [name, setName] = useState("");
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
    const cleanName = name.trim();
    if (!cleanName) {
      setFormError("Enter your name to create an account.");
      return;
    }

    setFormError("");
    clearError();
    setIsSubmitting(true);
    try {
      await register({ name: cleanName, email: email.trim(), password });
      const query = new URLSearchParams({
        registered: "1",
        next: nextPath,
      });
      router.replace(`${routes.login}?${query.toString()}`);
    } catch (registrationError) {
      setFormError(
        registrationError instanceof Error
          ? registrationError.message
          : "Unable to create your account. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const loginHref = `${routes.login}?next=${encodeURIComponent(nextPath)}`;

  return (
    <AuthLayout>
      {status === "loading" || user ? (
        <section className="auth-card">
          <AuthPending message="Checking your session…" />
        </section>
      ) : (
        <section className="auth-card" aria-labelledby="register-title">
          <div className="auth-card-heading">
            <p className="eyebrow">Make your next move</p>
            <h1 id="register-title">Create your account</h1>
            <p>Start with a few details. You can finish your profile later.</p>
          </div>

          {(formError || error) && (
            <AuthFeedback>{formError || error}</AuthFeedback>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            <AuthField
              id="name"
              label="Full name"
              type="text"
              autoComplete="name"
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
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
              autoComplete="new-password"
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <p className="password-hint">Use at least 8 characters.</p>
            <button
              className="auth-submit"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Creating account…" : "Create account"}
            </button>
          </form>

          <div className="auth-divider">
            <span />
            <span>or</span>
            <span />
          </div>
          <GoogleSignInButton nextPath={nextPath} />

          <p className="auth-switch">
            Already have an account? <Link href={loginHref}>Sign in</Link>
          </p>
        </section>
      )}
    </AuthLayout>
  );
}
