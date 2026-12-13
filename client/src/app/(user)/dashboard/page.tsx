"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Welcome, {user?.profile?.displayName ?? user?.email}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              You are signed in as <span className="font-medium text-slate-800">{user?.email}</span>
            </p>
          </div>
          <Link
            href="/settings"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Account settings
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Role</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">{user?.role}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Account Status</p>
            <p className="mt-1 text-lg font-semibold text-emerald-700">{user?.status}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Email Verification</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">
              {user?.emailVerified ? "Verified" : "Pending verification"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
