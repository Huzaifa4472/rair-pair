"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Loader from "@/components/Loader";
import { useAuth } from "@/context/AuthContext";

/** Wraps customer-only pages — bounces signed-out visitors to login. */
export default function AccountGuard({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status, router]);

  if (status !== "authenticated") {
    return <Loader label={status === "loading" ? "Loading" : "Redirecting"} />;
  }

  return <>{children}</>;
}
