"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/api";
import type { BookingItem, CreditWallet } from "@/types/hfa";

export default function DashboardPage() {
  const { user } = useAuth();
  const [wallet, setWallet] = useState<CreditWallet | null>(null);
  const [bookingsCount, setBookingsCount] = useState({ incoming: 0, outgoing: 0 });

  useEffect(() => {
    async function loadSummary() {
      try {
        const [walletRes, bookingsRes] = await Promise.all([
          apiRequest<{ wallet: CreditWallet }>("/wallet/me"),
          apiRequest<{ incoming: BookingItem[]; outgoing: BookingItem[] }>("/bookings"),
        ]);
        setWallet(walletRes.wallet);
        setBookingsCount({
          incoming: bookingsRes.incoming.length,
          outgoing: bookingsRes.outgoing.length,
        });
      } catch {
        // Ignore if backend unavailable
      }
    }
    void loadSummary();
  }, []);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl font-bold text-slate-900 sm:text-3xl">
              Welcome, {user?.profile?.displayName ?? user?.email}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Manage your skills, service listings, bookings, and time credits.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/marketplace"
              className="rounded-xl bg-[#4B42C2] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#3d35a8]"
            >
              Browse Marketplace
            </Link>
            <Link
              href="/services"
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Offer a Service
            </Link>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-[#FDFBF7] p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Available Credits</p>
            <p className="mt-1 font-serif text-2xl font-bold text-[#4B42C2]">
              {wallet?.availableCredits ?? 0}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FDFBF7] p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Locked Credits</p>
            <p className="mt-1 font-serif text-2xl font-bold text-amber-600">
              {wallet?.lockedCredits ?? 0}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FDFBF7] p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Incoming Requests</p>
            <p className="mt-1 font-serif text-2xl font-bold text-slate-900">{bookingsCount.incoming}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FDFBF7] p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Outgoing Requests</p>
            <p className="mt-1 font-serif text-2xl font-bold text-slate-900">{bookingsCount.outgoing}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
