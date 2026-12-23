import Link from "next/link";

const rules = [
  {
    title: "1. Respectful & Honest Exchanges",
    body: "Describe your skills, requirements, and availability accurately. Communicate clearly and honor agreed session times.",
  },
  {
    title: "2. Non-Monetary Credit System",
    body: "Hours operates on reusable internal time credits. Do not solicit or demand cash payments for services listed on the platform.",
  },
  {
    title: "3. Fair Completion & Confirmation",
    body: "Credits are locked upon booking acceptance and released only when the service is completed. Cancel early if your availability changes.",
  },
  {
    title: "4. Account Integrity",
    body: "Maintain one personal account per member. Do not share credentials or attempt to manipulate credit balances.",
  },
];

export default function GuidelinesPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link href="/" className="text-sm font-medium text-[#4B42C2] hover:underline">
        ← Back to Home
      </Link>
      <h1 className="mt-4 font-serif text-3xl font-bold text-slate-900">Community Guidelines</h1>
      <p className="mt-2 text-sm text-slate-600">
        Standards that keep Hours safe, fair, and welcoming for every member.
      </p>
      <div className="mt-8 space-y-4">
        {rules.map((rule) => (
          <section key={rule.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">{rule.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{rule.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
