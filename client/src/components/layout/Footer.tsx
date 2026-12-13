import Link from "next/link";

const footerColumns = [
  {
    title: "Explore",
    links: [
      { label: "Browse services", href: "/#browse" },
      { label: "How it works", href: "/#how" },
      { label: "Credit system", href: "/#credits" },
    ],
  },
  {
    title: "For providers",
    links: [
      { label: "Become a provider", href: "/register" },
      { label: "Community guidelines", href: "/#why" },
      { label: "Trust and safety", href: "/#faq" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help center", href: "/#faq" },
      { label: "FAQs", href: "/#faq" },
      { label: "Sign in", href: "/login" },
    ],
  },
  {
    title: "Platform",
    links: [
      { label: "About Hours", href: "/#why" },
      { label: "AI & LLM guide", href: "/llms.txt" },
      { label: "Create account", href: "/register" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {footerColumns.map((col) => (
            <div key={col.title}>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                {col.title}
              </h2>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-slate-600 transition hover:text-[#4B42C2]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/" className="font-serif text-xl font-bold text-slate-900">
              Hours<span className="text-[#4B42C2]">.</span>
            </Link>
            <span className="text-sm text-slate-500">
              © 2026 Hours. A community where everyone&apos;s time has value.
            </span>
          </div>
          <p className="text-xs text-slate-400">Share your time, get your time.</p>
        </div>
      </div>
    </footer>
  );
}
