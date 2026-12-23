"use client";

import { useState } from "react";
import Link from "next/link";
import { AuthInput } from "@/components/auth/AuthInput";
import { AuthShell } from "@/components/auth/AuthShell";
import { useAuth } from "@/hooks/useAuth";
import { ApiClientError, apiRequest } from "@/lib/api";

export default function VerifyEmailPage() {
  const { refresh } = useAuth();
  const [token, setToken] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      const data = await apiRequest<{ message: string }>("/auth/verify-email", {
        method: "POST",
        body: JSON.stringify({ token }),
      });
      await refresh();
      setMessage(data.message);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Verification failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Verify Email"
      subtitle="Paste your email verification token to mark your account as verified."
      backHref="/dashboard"
      backLabel="Back to dashboard"
    >
      {error ? (
        <div
          role="alert"
          className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700"
        >
          {error}
        </div>
      ) : null}

      {message ? (
        <div className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {message}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthInput
          label="Verification token"
          icon="key"
          type="text"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Verification token"
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#2EAB6F] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#25945f] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Verifying..." : "Verify Email"}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-slate-500">
        <Link href="/dashboard" className="font-semibold text-[#2EAB6F] hover:underline">
          Go to Dashboard
        </Link>
      </p>
    </AuthShell>
  );
}
