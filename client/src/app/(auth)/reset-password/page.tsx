"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthInput } from "@/components/auth/AuthInput";
import { AuthShell } from "@/components/auth/AuthShell";
import { ApiClientError, apiRequest } from "@/lib/api";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await apiRequest<{ message: string }>("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, newPassword }),
      });
      router.push("/login");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to reset password");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Reset Password"
      subtitle="Enter your reset token and choose a new password to secure your account."
      backHref="/forgot-password"
      backLabel="Back to forgot password"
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
          label="Reset token"
          icon="key"
          type="text"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Reset token"
          required
        />
        <AuthInput
          label="New password"
          icon="lock"
          type="password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="New password"
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="mt-2 flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#2EAB6F] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#25945f] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Updating..." : "Reset Password"}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-slate-500">
        Remembered your password?{" "}
        <Link href="/login" className="font-semibold text-[#2EAB6F] hover:underline">
          Sign In here
        </Link>
      </p>
    </AuthShell>
  );
}
