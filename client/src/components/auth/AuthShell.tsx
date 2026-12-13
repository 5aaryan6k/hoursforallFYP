import Link from "next/link";

interface AuthShellProps {
  title: string;
  subtitle: string;
  backHref?: string;
  backLabel?: string;
  children: React.ReactNode;
}

export function AuthShell({
  title,
  subtitle,
  backHref = "/",
  backLabel = "Go back",
  children,
}: AuthShellProps) {
  return (
    <div className="flex min-h-[calc(100vh-140px)] items-center justify-center bg-[#F4F6F8] px-4 py-10 sm:px-6 sm:py-14">
      <div className="w-full max-w-[420px] rounded-[28px] border border-slate-200/80 bg-[#FAFBFB] p-6 shadow-[0_14px_40px_rgba(15,23,42,0.06)] sm:p-8">
        <div>
          <Link
            href={backHref}
            aria-label={backLabel}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
        </div>

        <div className="mt-4 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[1.65rem]">
            {title}
          </h1>
          <p className="mx-auto mt-2 max-w-xs text-xs leading-relaxed text-slate-500 sm:text-sm">
            {subtitle}
          </p>
        </div>

        <div className="mt-7">{children}</div>
      </div>
    </div>
  );
}
