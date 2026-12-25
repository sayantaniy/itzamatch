"use client";

import { useSearchParams } from "next/navigation";
import LoginForm from "@/components/auth/LoginForm";
import { getSafeReturnTo } from "@/utils/redirect";

export default function LoginRoute() {
  const searchParams = useSearchParams();

  return (
    <LoginForm
      isRegistered={searchParams.get("registered") === "1"}
      nextPath={getSafeReturnTo(searchParams.get("next") ?? undefined)}
    />
  );
}
