"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

/**
 * Prevents authenticated users from accessing guest-only auth pages (/login, /register, etc.).
 * Users must log out before signing in to or creating another account.
 */
export function GuestOnlyRoute({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) {
      router.replace("/dashboard");
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm font-medium text-slate-500">Checking session...</p>
      </div>
    );
  }

  if (user) {
    return null;
  }

  return <>{children}</>;
}
