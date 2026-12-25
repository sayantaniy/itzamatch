"use client";

import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import type { CredentialResponse } from "@react-oauth/google";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { googleClientId } from "@/config/client";
import { useAuth } from "@/hooks/useAuth";
import { getErrorMessage } from "@/services/api-client";

type GoogleSignInButtonProps = {
  nextPath: string;
};

export function GoogleSignInButton({
  nextPath,
}: GoogleSignInButtonProps) {
  const { loginWithGoogle } = useAuth();
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSuccess(response: CredentialResponse) {
    setError("");
    if (!response.credential) {
      setError("Google did not return an ID token. Please try again.");
      return;
    }

    setIsSubmitting(true);
    try {
      await loginWithGoogle(response.credential);
      router.replace(nextPath);
      router.refresh();
    } catch (loginError) {
      setError(getErrorMessage(loginError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="google-sign-in">
      {googleClientId ? (
        <div className="google-button-wrap" aria-busy={isSubmitting}>
          <GoogleOAuthProvider clientId={googleClientId}>
            <GoogleLogin
              onSuccess={handleSuccess}
              onError={() => {
                setError(
                  "Google sign-in was canceled or could not be completed. Please try again.",
                );
              }}
              size="large"
              shape="pill"
              theme="outline"
              text="continue_with"
            />
          </GoogleOAuthProvider>
          {isSubmitting && (
            <span className="google-button-loading" role="status">
              Signing in…
            </span>
          )}
        </div>
      ) : (
        <p className="auth-note" role="status">
          Google sign-in is not configured for this environment.
        </p>
      )}
      {error && <AuthInlineError>{error}</AuthInlineError>}
    </div>
  );
}

function AuthInlineError({ children }: { children: string }) {
  return (
    <p className="form-feedback form-feedback-error" role="alert" aria-live="polite">
      {children}
    </p>
  );
}
