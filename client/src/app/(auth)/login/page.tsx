"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthInput } from "@/components/auth/AuthInput";
import { AuthShell } from "@/components/auth/AuthShell";
import { useAuth } from "@/hooks/useAuth";
import { ApiClientError, apiRequest } from "@/lib/api";
import { loginSchema } from "@/lib/validation/auth";
import type { AuthUser } from "@/types/auth";

export default function LoginPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const parsed = loginSchema.safeParse({ email, password, rememberMe });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your inputs");
      return;
    }

    setLoading(true);
    try {
      await apiRequest<{ user: AuthUser }>("/auth/login", {
        method: "POST",
        body: JSON.stringify(parsed.data),
      });
      await refresh();
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to sign in");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Log in"
      subtitle="Enter your email and password to securely access your account and manage your services."
      backHref="/"
      backLabel="Back to home"
    >
      {error ? (
        <div
          role="alert"
          className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700"
        >
          {error}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <AuthInput
          label="Email address"
          icon="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          required
        />
        <AuthInput
          label="Password"
          icon="lock"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          required
        />

        <div className="flex items-center justify-between px-1 pt-1 text-xs">
          <label className="flex cursor-pointer items-center gap-2 text-slate-600">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-[#2EAB6F] focus:ring-[#2EAB6F]"
            />
            Remember me
          </label>
          <Link href="/forgot-password" className="font-medium text-slate-600 hover:text-[#2EAB6F]">
            Forgot Password
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-2 flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#2EAB6F] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#25945f] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Login"}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-slate-500">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-semibold text-[#2EAB6F] hover:underline">
          Sign Up here
        </Link>
      </p>
    </AuthShell>
  );
}
