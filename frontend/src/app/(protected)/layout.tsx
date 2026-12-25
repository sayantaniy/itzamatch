import type { ReactNode } from "react";
import { ProtectedLayout } from "@/layouts/ProtectedLayout";

export default function ProtectedRouteLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <ProtectedLayout>{children}</ProtectedLayout>;
}
