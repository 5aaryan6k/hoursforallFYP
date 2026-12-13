"use client";

import { useState } from "react";
import Link from "next/link";
import { AuthInput } from "@/components/auth/AuthInput";
import { AuthShell } from "@/components/auth/AuthShell";
import { ApiClientError, apiRequest } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      const data = await apiRequest<{ message: string; resetToken?: string }>("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setMessage(
        data.resetToken
          ? `${data.message} (Dev token: ${data.resetToken})`
          : data.message
      );
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Forgot Password"
      subtitle="Enter your email address to receive a reset link and regain access to your account."
      backHref="/login"
      backLabel="Back to login"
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
        <div className="mb-4 break-all rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {message}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4">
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

        <button
          type="submit"
          disabled={loading}
          className="flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#2EAB6F] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#25945f] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Sending..." : "Continue"}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-slate-500">
        Have a reset token?{" "}
        <Link href="/reset-password" className="font-semibold text-[#2EAB6F] hover:underline">
          Reset password here
        </Link>
      </p>
    </AuthShell>
  );
}
