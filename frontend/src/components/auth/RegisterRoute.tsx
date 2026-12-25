"use client";

import { useSearchParams } from "next/navigation";
import RegisterForm from "@/components/auth/RegisterForm";
import { getSafeReturnTo } from "@/utils/redirect";

export default function RegisterRoute() {
  const searchParams = useSearchParams();

  return (
    <RegisterForm
      nextPath={getSafeReturnTo(searchParams.get("next") ?? undefined)}
    />
  );
}
