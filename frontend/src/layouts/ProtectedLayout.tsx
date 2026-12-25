"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { AuthPending } from "@/components/auth/AuthPending";
import { routes } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { AppLayout } from "@/layouts/AppLayout";

export function ProtectedLayout({ children }: { children: ReactNode }) {
  const { status, user } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace(
        `${routes.login}?next=${encodeURIComponent(pathname || routes.home)}`,
      );
    }
  }, [status, pathname, router]);

  if (status === "loading") {
    return <AuthPending message="Checking your session…" />;
  }
  if (status !== "authenticated" || !user) return null;

  return <AppLayout>{children}</AppLayout>;
}
