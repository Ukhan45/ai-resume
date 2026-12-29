"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { safeNextPath } from "@/lib/utils";
import { Spinner } from "@/components/ui/Spinner";

type Mode =
  | "protected" // signed in AND email verified
  | "guest" // login / signup / forgot password: hide from verified users
  | "unverified"; // verify-email page: signed in but not yet verified

export function RouteGuard({ mode, children }: { mode: Mode; children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  let redirectTo: string | null = null;
  if (!loading) {
    const verified = !!user?.emailVerified;
    if (mode === "protected") {
      if (!user) redirectTo = `/login?next=${encodeURIComponent(pathname)}`;
      else if (!verified) redirectTo = "/verify-email";
    } else if (mode === "guest") {
      if (user && verified) redirectTo = safeNextPath(window.location.search);
    } else {
      if (!user) redirectTo = "/login";
      else if (verified) redirectTo = "/dashboard";
    }
  }

  useEffect(() => {
    if (redirectTo) router.replace(redirectTo);
  }, [redirectTo, router]);

  if (loading || redirectTo) return <Spinner fullPage />;
  return <>{children}</>;
}
