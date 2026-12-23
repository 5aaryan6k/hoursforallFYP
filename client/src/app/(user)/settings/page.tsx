"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/hooks/useAuth";
import { ApiClientError, apiRequest } from "@/lib/api";
import { changePasswordSchema } from "@/lib/validation/auth";
import type { SessionInfo } from "@/types/auth";

export default function SettingsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [sessions, setSessions] = useState<SessionInfo[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | undefined>();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadSessions() {
      try {
        const data = await apiRequest<{ sessions: SessionInfo[]; currentSessionId?: string }>("/auth/sessions");
        setSessions(data.sessions);
        setCurrentSessionId(data.currentSessionId);
      } catch {
        // Ignore if session list fails
      }
    }
    void loadSessions();
  }, []);

  async function handleChangePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);

    const parsed = changePasswordSchema.safeParse({
      currentPassword,
      newPassword,
      confirmNewPassword,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your inputs");
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest<{ message: string }>("/auth/change-password", {
        method: "POST",
        body: JSON.stringify({
          currentPassword: parsed.data.currentPassword,
          newPassword: parsed.data.newPassword,
        }),
      });
      setMessage(data.message);
      router.push("/login");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to update password");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogoutAll() {
    await apiRequest<{ message: string }>("/auth/logout-all", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function handleRevokeSession(sessionId: string) {
    setError(null);
    try {
      await apiRequest<{ message: string }>(`/auth/sessions/${sessionId}`, { method: "DELETE" });
      if (sessionId === currentSessionId) {
        router.push("/login");
        router.refresh();
        return;
      }
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to revoke session");
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Account Settings</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage your password and active sessions for {user?.email}.
        </p>

        {error ? (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        ) : null}
        {message ? (
          <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
            {message}
          </div>
        ) : null}

        <form onSubmit={handleChangePassword} className="mt-6 max-w-md space-y-4">
          <Input
            label="Current password"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
          <Input
            label="New password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <Input
            label="Confirm new password"
            type="password"
            value={confirmNewPassword}
            onChange={(e) => setConfirmNewPassword(e.target.value)}
            required
          />
          <Button type="submit" loading={loading}>
            Update password
          </Button>
        </form>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Active Sessions</h2>
            <p className="text-sm text-slate-600">Devices currently signed in to your account.</p>
          </div>
          <Button variant="danger" onClick={handleLogoutAll}>
            Sign out all devices
          </Button>
        </div>

        <ul className="mt-6 divide-y divide-slate-200">
          {sessions.map((session) => (
            <li key={session.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
              <div>
                <p className="font-medium text-slate-800">
                  {session.userAgent ?? "Unknown device"}
                  {session.id === currentSessionId ? (
                    <span className="ml-2 rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                      Current
                    </span>
                  ) : null}
                </p>
                <p className="text-xs text-slate-500">
                  IP: {session.ipAddress ?? "N/A"} · Expires {new Date(session.expiresAt).toLocaleDateString()}
                </p>
              </div>
              <Button variant="outline" onClick={() => void handleRevokeSession(session.id)}>
                Revoke
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
