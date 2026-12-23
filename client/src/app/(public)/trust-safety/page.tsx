import Link from "next/link";

export default function TrustSafetyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link href="/" className="text-sm font-medium text-[#4B42C2] hover:underline">
        ← Back to Home
      </Link>
      <h1 className="mt-4 font-serif text-3xl font-bold text-slate-900">Trust &amp; Safety</h1>
      <p className="mt-2 text-sm text-slate-600">
        How Hours protects member accounts, credit balances, and community exchanges.
      </p>
      <div className="mt-8 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-600 shadow-sm">
        <p>
          <strong>Session Security:</strong> Accounts use scrypt password hashing, HTTP-only session
          cookies, and single-active-session enforcement so you must log out before switching accounts.
        </p>
        <p>
          <strong>Protected Credits:</strong> Credits are locked on booking acceptance and only released
          to the provider after completion, preventing double-spending or premature transfers.
        </p>
        <p>
          <strong>Cancellations &amp; Reviews:</strong> Cancelled accepted bookings return locked credits
          to the requester, and completed exchanges support transparent member reviews.
        </p>
      </div>
    </div>
  );
}
