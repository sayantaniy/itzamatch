import Link from "next/link";
import type { ReactNode } from "react";
import { Brand } from "@/components/Brand";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth-layout">
      <header className="auth-topbar">
        <Brand />
        <Link className="back-home-link" href="/">
          Back to home
        </Link>
      </header>
      <main className="auth-main">{children}</main>
      <footer className="auth-footer">
        <span>ItzAmatch</span>
        <span>Thoughtful matches. Better next steps.</span>
      </footer>
    </div>
  );
}
