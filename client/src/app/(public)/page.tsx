import Link from "next/link";

const features = [
  {
    title: "Share Your Skills",
    description:
      "Offer tutoring, design, coding, language practice, or everyday services to members of your community.",
  },
  {
    title: "Earn Time Credits",
    description:
      "Every hour you contribute earns credits you can spend on any skill or service listed on the platform.",
  },
  {
    title: "Trusted & Verified",
    description:
      "Secure accounts, verified sessions, and transparent community feedback keep exchanges fair for everyone.",
  },
];

export default function LandingPage() {
  return (
    <div className="bg-gradient-to-b from-indigo-50/70 via-white to-slate-50">
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center rounded-full bg-indigo-100 px-3.5 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-700">
            Share Your Time, Get Your Time
          </span>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Exchange skills and services with time-based credits
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-slate-600">
            Hours connects individuals and organizations to trade knowledge, mentorship, and practical services without
            cash barriers—every hour shared becomes an hour you can use.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/register"
              className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              Create an account
            </Link>
            <Link
              href="/login"
              className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50"
            >
              Sign in
            </Link>
          </div>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h2 className="text-lg font-semibold text-slate-900">{feature.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
