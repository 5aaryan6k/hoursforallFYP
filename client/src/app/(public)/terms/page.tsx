import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link href="/" className="text-sm font-medium text-[#4B42C2] hover:underline">
        ← Back to Home
      </Link>
      <h1 className="mt-4 font-serif text-3xl font-bold text-slate-900">Terms of Service</h1>
      <p className="mt-2 text-sm text-slate-600">Core terms governing participation on Hours.</p>
      <div className="mt-8 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-600 shadow-sm">
        <p>
          By creating an account on Hours, you agree to exchange skills and services in good faith using
          internal platform credits, without monetary payment between members.
        </p>
        <p>
          Platform credits have no cash value outside Hours and are tracked in an auditable transaction
          ledger. Accounts that violate community guidelines or attempt credit manipulation may be
          suspended.
        </p>
      </div>
    </div>
  );
}
