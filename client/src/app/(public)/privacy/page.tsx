import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link href="/" className="text-sm font-medium text-[#4B42C2] hover:underline">
        ← Back to Home
      </Link>
      <h1 className="mt-4 font-serif text-3xl font-bold text-slate-900">Privacy Policy</h1>
      <p className="mt-2 text-sm text-slate-600">How Hours handles your account and profile data.</p>
      <div className="mt-8 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-600 shadow-sm">
        <p>
          Hours collects only the account and profile details required to authenticate your session,
          display your offered skills and services, and process credit bookings.
        </p>
        <p>
          Passwords are never stored in plaintext, and session tokens are stored exclusively as
          cryptographic SHA-256 hashes.
        </p>
      </div>
    </div>
  );
}
