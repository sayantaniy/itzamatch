"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Brand } from "@/components/Brand";
import { routes } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";

export function AppLayout({ children }: { children: ReactNode }) {
  const { user, status, error, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const router = useRouter();

  async function handleLogout() {
    setIsLoggingOut(true);
    setLogoutError("");
    try {
      await logout();
      router.replace(routes.home);
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : "Unable to sign out.",
      );
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <Brand />
        <div className="topbar-actions">
          {status === "loading" ? (
            <span className="auth-status" role="status">
              Checking sign-in…
            </span>
          ) : user ? (
            <div className="profile-chip">
              <span className="profile-avatar" aria-hidden="true">
                {user.name.charAt(0).toUpperCase()}
              </span>
              <span className="profile-details">
                <strong>{user.name}</strong>
                <span>{user.email}</span>
              </span>
              <button
                className="sign-out-button"
                onClick={handleLogout}
                type="button"
                disabled={isLoggingOut}
              >
                {isLoggingOut ? "Signing out…" : "Sign out"}
              </button>
            </div>
          ) : (
            <nav className="public-nav" aria-label="Account">
              <Link className="sign-in-link" href={routes.login}>
                Sign in
              </Link>
              <Link className="sign-up-link" href={routes.register}>
                Create account
              </Link>
            </nav>
          )}
          <span className="development-badge">
            <span className="status-dot" />
            In development
          </span>
        </div>
      </header>
      {(error || logoutError) && (
        <p className="auth-feedback" role="alert">
          {logoutError || error}
        </p>
      )}
      {children}
      <footer className="footer">
        <span>ItzAmatch</span>
        <span>Thoughtful matches. Better next steps.</span>
      </footer>
    </div>
  );
}
