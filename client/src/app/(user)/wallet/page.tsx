"use client";

import { useEffect, useState } from "react";
import { ApiClientError, apiRequest } from "@/lib/api";
import type { CreditWallet } from "@/types/hfa";

export default function WalletPage() {
  const [wallet, setWallet] = useState<CreditWallet | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadWallet() {
      try {
        const data = await apiRequest<{ wallet: CreditWallet }>("/wallet/me");
        setWallet(data.wallet);
      } catch (err) {
        setError(err instanceof ApiClientError ? err.message : "Failed to load wallet");
      }
    }
    void loadWallet();
  }, []);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="font-serif text-2xl font-bold text-slate-900 sm:text-3xl">Credit Wallet</h1>
        <p className="mt-1 text-sm text-slate-600">
          Every credit earned, locked, refunded, and released is recorded in an auditable ledger.
        </p>

        {error ? (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        ) : null}

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-[#FDFBF7] p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">Available</p>
            <p className="mt-1 font-serif text-2xl font-bold text-[#4B42C2]">
              {wallet?.availableCredits ?? 0}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FDFBF7] p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">Locked</p>
            <p className="mt-1 font-serif text-2xl font-bold text-amber-600">
              {wallet?.lockedCredits ?? 0}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FDFBF7] p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">Total Earned</p>
            <p className="mt-1 font-serif text-2xl font-bold text-emerald-700">
              {wallet?.totalEarned ?? 0}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FDFBF7] p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">Total Spent</p>
            <p className="mt-1 font-serif text-2xl font-bold text-slate-800">
              {wallet?.totalSpent ?? 0}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-lg font-semibold text-slate-900">Transaction Ledger</h2>
        {!wallet || wallet.transactions.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No credit transactions recorded yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">Type</th>
                  <th className="py-2 pr-3">Note</th>
                  <th className="py-2 pr-3 text-right">Amount</th>
                  <th className="py-2 text-right">Available After</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {wallet.transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="whitespace-nowrap py-3 pr-3 text-xs text-slate-500">
                      {new Date(tx.createdAt).toLocaleDateString()}
                    </td>
                    <td className="whitespace-nowrap py-3 pr-3 font-medium text-slate-800">
                      {tx.type}
                    </td>
                    <td className="py-3 pr-3 text-slate-600">{tx.note ?? "-"}</td>
                    <td
                      className={`whitespace-nowrap py-3 pr-3 text-right font-semibold ${
                        tx.amount >= 0 ? "text-emerald-600" : "text-rose-600"
                      }`}
                    >
                      {tx.amount > 0 ? `+${tx.amount}` : tx.amount}
                    </td>
                    <td className="whitespace-nowrap py-3 text-right text-slate-700">
                      {tx.balanceAfter}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
