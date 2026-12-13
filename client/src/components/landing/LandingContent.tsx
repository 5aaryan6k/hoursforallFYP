"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FAQ_ITEMS } from "./faqData";

const POPULAR_SKILLS = ["All", "Python", "Logo design", "English", "Mathematics"];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Join Hours",
    description: "Create your account and list the skills or services you are comfortable sharing.",
  },
  {
    step: "02",
    title: "Discover or offer",
    description: "Browse services offered by community members or publish your own listing.",
  },
  {
    step: "03",
    title: "Exchange services",
    description: "Agree on a time, collaborate in person or online, and complete the session.",
  },
  {
    step: "04",
    title: "Earn and spend credits",
    description: "Receive time credits when you help someone, then spend them whenever you need help.",
  },
];

const SAMPLE_SERVICES = [
  {
    title: "Python Programming Tutoring",
    category: "Tech & Coding",
    credits: 2,
    duration: "2 hrs",
    summary: "Hands-on fundamentals, debugging, and data structures for beginners and students.",
    tags: ["python", "coding", "tutoring"],
  },
  {
    title: "Website Development Consultation",
    category: "Tech & Coding",
    credits: 1,
    duration: "1 hr",
    summary: "Architecture feedback, accessibility review, and deployment guidance for web apps.",
    tags: ["web", "development", "consultation"],
  },
  {
    title: "English Conversation Practice",
    category: "Languages",
    credits: 1,
    duration: "1 hr",
    summary: "Relaxed speaking practice for fluency, pronunciation, and everyday confidence.",
    tags: ["english", "language", "speaking"],
  },
  {
    title: "Logo Design",
    category: "Design",
    credits: 2,
    duration: "2 hrs",
    summary: "Clean vector concepts and brand direction for student projects or local initiatives.",
    tags: ["logo design", "design", "branding"],
  },
  {
    title: "Mathematics Help",
    category: "Academics",
    credits: 1,
    duration: "1 hr",
    summary: "Step-by-step problem solving in algebra, calculus, and probability.",
    tags: ["mathematics", "math", "academics"],
  },
  {
    title: "Portrait Photography",
    category: "Creative",
    credits: 2,
    duration: "2 hrs",
    summary: "Natural-light headshots and editing tips for portfolios and professional profiles.",
    tags: ["photography", "creative"],
  },
  {
    title: "Resume and Interview Coaching",
    category: "Career",
    credits: 2,
    duration: "2 hrs",
    summary: "Structured resume feedback and mock interviews tailored to your target role.",
    tags: ["resume", "interview", "career"],
  },
  {
    title: "Basic Home Repairs",
    category: "Practical",
    credits: 1,
    duration: "1 hr",
    summary: "Guidance and practical help with furniture assembly, shelving, and minor fixes.",
    tags: ["repairs", "home", "practical"],
  },
];

const WHY_HOURS = [
  {
    title: "Skill recognition",
    description: "Every practical, creative, or academic skill carries real value in the community.",
  },
  {
    title: "Accessible learning",
    description: "Get 1-on-1 support without financial barriers holding you back.",
  },
  {
    title: "Mutual growth",
    description: "Teach what you already know well while learning something entirely new.",
  },
  {
    title: "Flexible exchanges",
    description: "Schedule sessions that fit your availability, online or locally.",
  },
  {
    title: "A trusted community",
    description: "Member profiles, reviews, and clear expectations keep exchanges reliable.",
  },
  {
    title: "Transparent credits",
    description: "Every credit earned or spent is recorded in an auditable ledger.",
  },
];

const SAMPLE_LEDGER = [
  { date: "Mar 12", desc: "Booked resume coaching", delta: "-2", up: false, balance: "3" },
  { date: "Mar 09", desc: "Taught Python basics", delta: "+2", up: true, balance: "5" },
  { date: "Mar 07", desc: "Taught Python basics", delta: "+2", up: true, balance: "3" },
  { date: "Mar 04", desc: "Taught English conversation", delta: "+1", up: true, balance: "1" },
];

export function LandingContent() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeQuickTag, setActiveQuickTag] = useState("All");

  const filteredServices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return SAMPLE_SERVICES.filter((service) => {
      const matchesTag =
        activeQuickTag === "All" ||
        service.title.toLowerCase().includes(activeQuickTag.toLowerCase()) ||
        service.tags.some((tag) => tag.includes(activeQuickTag.toLowerCase()));

      const matchesQuery =
        !query ||
        service.title.toLowerCase().includes(query) ||
        service.category.toLowerCase().includes(query) ||
        service.summary.toLowerCase().includes(query) ||
        service.tags.some((tag) => tag.includes(query));

      return matchesTag && matchesQuery;
    });
  }, [searchQuery, activeQuickTag]);

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const browseSection = document.getElementById("browse");
    browseSection?.scrollIntoView({ behavior: "smooth" });
  }

  function handleQuickFilter(skill: string) {
    setActiveQuickTag(skill);
    setSearchQuery(skill === "All" ? "" : skill);
    const browseSection = document.getElementById("browse");
    browseSection?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="bg-[#FDFBF7]">
      {/* Hero Section */}
      <section
        aria-labelledby="hero-heading"
        className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:py-24"
      >
        <div className="lg:col-span-7">
          <p className="inline-flex items-center rounded-full border border-[#4B42C2]/20 bg-[#4B42C2]/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-[#4B42C2]">
            Share your time, get your time
          </p>
          <h1
            id="hero-heading"
            className="mt-5 font-serif text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-[3.25rem]"
          >
            Your time has value. Share it,{" "}
            <mark className="rounded bg-[#F2B94B]/45 px-1.5 py-0.5 text-slate-900">earn it</mark>,
            use it.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Hours connects people who have skills to share with people who need them. Help someone,
            earn credits, and spend them when you need help yourself.
          </p>

          <form
            onSubmit={handleSearchSubmit}
            role="search"
            aria-label="Search skills and services"
            className="mt-7 flex flex-col gap-2.5 sm:flex-row"
          >
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setActiveQuickTag("All");
              }}
              placeholder="What do you need help with?"
              aria-label="Search services"
              className="min-h-[46px] flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-[#4B42C2] focus:outline-none focus:ring-2 focus:ring-[#4B42C2]/20"
            />
            <button
              type="submit"
              className="min-h-[46px] rounded-xl bg-[#4B42C2] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3d35a8]"
            >
              Search
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-500">
            <span>Popular:</span>
            {POPULAR_SKILLS.filter((s) => s !== "All").map((skill) => (
              <button
                key={skill}
                type="button"
                onClick={() => handleQuickFilter(skill)}
                className="rounded-lg px-2 py-1 font-medium text-slate-700 underline decoration-[#F2B94B] decoration-2 underline-offset-4 transition hover:text-[#4B42C2]"
              >
                {skill}
              </button>
            ))}
          </div>
        </div>

        {/* Hero Visual: Clock + Sample Wallet Statement */}
        <div className="lg:col-span-5">
          <div className="relative mx-auto max-w-md rounded-3xl border border-slate-200/90 bg-white p-5 shadow-lg sm:p-6">
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Sample wallet statement
                </p>
                <p className="mt-1 font-serif text-3xl font-bold text-slate-900">
                  3 <span className="font-sans text-base font-medium text-slate-500">credits</span>
                </p>
              </div>
              <svg
                className="h-16 w-16 shrink-0"
                viewBox="0 0 400 400"
                aria-hidden="true"
              >
                <circle cx="200" cy="200" r="178" fill="#4B42C2" />
                <circle
                  cx="200"
                  cy="200"
                  r="146"
                  fill="none"
                  stroke="#F6EFE0"
                  strokeWidth="16"
                  strokeDasharray="4 72"
                />
                <line
                  x1="200"
                  y1="200"
                  x2="255"
                  y2="165"
                  stroke="#F2B94B"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <line
                  x1="200"
                  y1="200"
                  x2="200"
                  y2="82"
                  stroke="#F6EFE0"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                <circle cx="200" cy="200" r="14" fill="#F2B94B" />
              </svg>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400">
                    <th className="py-2 pr-2 font-medium">Date</th>
                    <th className="py-2 pr-2 font-medium">Description</th>
                    <th className="py-2 pr-2 text-right font-medium">Credits</th>
                    <th className="py-2 text-right font-medium">Bal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {SAMPLE_LEDGER.map((row) => (
                    <tr key={`${row.date}-${row.desc}`}>
                      <td className="whitespace-nowrap py-2.5 pr-2 text-slate-500">{row.date}</td>
                      <td className="py-2.5 pr-2 font-medium text-slate-800">{row.desc}</td>
                      <td
                        className={`whitespace-nowrap py-2.5 pr-2 text-right font-semibold ${
                          row.up ? "text-emerald-600" : "text-slate-700"
                        }`}
                      >
                        {row.delta}
                      </td>
                      <td className="whitespace-nowrap py-2.5 text-right text-slate-500">
                        {row.balance}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-[11px] text-slate-400">
              Illustrative figures, not live data.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how" aria-labelledby="how-heading" className="border-t border-slate-200/80 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4B42C2]">
              How it works
            </p>
            <h2 id="how-heading" className="mt-2 font-serif text-3xl font-bold text-slate-900 sm:text-4xl">
              A simple way to exchange value.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item) => (
              <article
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-[#FDFBF7] p-6"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#4B42C2] text-xs font-bold text-white">
                  {item.step}
                </span>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Browse Services */}
      <section id="browse" aria-labelledby="browse-heading" className="border-t border-slate-200/80 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4B42C2]">
                Browse services
              </p>
              <h2 id="browse-heading" className="mt-2 font-serif text-3xl font-bold text-slate-900 sm:text-4xl">
                Find the help you need.
              </h2>
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter services by skill">
              {POPULAR_SKILLS.map((skill) => {
                const isActive = activeQuickTag === skill;
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => handleQuickFilter(skill)}
                    aria-pressed={isActive}
                    className={`min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      isActive
                        ? "bg-[#4B42C2] text-white"
                        : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredServices.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <p className="text-sm font-medium text-slate-700">
                No sample services matched &ldquo;{searchQuery}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => handleQuickFilter("All")}
                className="mt-3 text-sm font-semibold text-[#4B42C2] hover:underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {filteredServices.map((service) => (
                <article
                  key={service.title}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-[#4B42C2]/40 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                        {service.category}
                      </span>
                      <span className="text-xs font-bold text-[#4B42C2]">
                        {service.credits} {service.credits === 1 ? "credit" : "credits"}
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-semibold text-slate-900">{service.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">{service.summary}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                    <span>{service.duration}</span>
                    <Link
                      href="/register"
                      className="font-semibold text-[#4B42C2] hover:underline"
                    >
                      Join to request →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Credits Highlight */}
      <section id="credits" aria-labelledby="credits-heading" className="bg-[#4B42C2] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#F2B94B]">
                Credit system
              </p>
              <h2 id="credits-heading" className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
                Your skills create value. Your credits keep it moving.
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-indigo-100">
                Every hour you spend helping another member adds credits to your wallet. Those credits
                stay reserved during active requests and settle only when both sides confirm
                completion.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 lg:col-span-5">
              <div className="rounded-2xl bg-white/10 p-5 backdrop-blur-sm">
                <p className="font-serif text-2xl font-bold text-[#F2B94B]">1 hr = 1 credit</p>
                <p className="mt-1 text-xs text-indigo-100">Equal value for every member&apos;s time</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-5 backdrop-blur-sm">
                <p className="font-serif text-2xl font-bold text-[#F2B94B]">Auditable</p>
                <p className="mt-1 text-xs text-indigo-100">Full ledger history on every exchange</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Hours */}
      <section id="why" aria-labelledby="why-heading" className="border-b border-slate-200/80 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4B42C2]">
              About Hours
            </p>
            <h2 id="why-heading" className="mt-2 font-serif text-3xl font-bold text-slate-900 sm:text-4xl">
              More than a marketplace. A community of shared skills.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_HOURS.map((pillar) => (
              <article key={pillar.title} className="rounded-2xl border border-slate-200 p-6">
                <h3 className="text-base font-semibold text-slate-900">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{pillar.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" aria-labelledby="faq-heading" className="py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#4B42C2]">FAQ</p>
          <h2 id="faq-heading" className="mt-2 font-serif text-3xl font-bold text-slate-900 sm:text-4xl">
            Common questions
          </h2>

          <div className="mt-8 space-y-3">
            {FAQ_ITEMS.map((item) => (
              <details
                key={item.question}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <summary className="cursor-pointer list-none font-semibold text-slate-900 marker:hidden">
                  <div className="flex items-center justify-between gap-4">
                    <span>{item.question}</span>
                    <span className="text-lg text-[#4B42C2] transition group-open:rotate-45" aria-hidden="true">
                      +
                    </span>
                  </div>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section aria-labelledby="cta-heading" className="border-t border-slate-200/80 bg-[#F6EFE0] py-16">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 id="cta-heading" className="font-serif text-2xl font-bold text-slate-900 sm:text-3xl">
              Your next skill exchange starts here.
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Someone needs what you know. Someone knows what you need.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/register"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-[#4B42C2] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3d35a8]"
            >
              Join Hours today
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
