"use client";

import { useState, type InputHTMLAttributes } from "react";

type IconKind = "user" | "email" | "lock" | "key";

interface AuthInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon: IconKind;
  error?: string;
}

function LeadingIcon({ icon }: { icon: IconKind }) {
  switch (icon) {
    case "user":
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M20 21a8 8 0 10-16 0" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      );
    case "email":
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 7l9 6 9-6" />
        </svg>
      );
    case "lock":
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="4" y="11" width="16" height="9" rx="2" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 11V7a4 4 0 118 0v4" />
        </svg>
      );
    case "key":
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="7.5" cy="15.5" r="3.5" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 12.5L20 3m-3 3l2 2" />
        </svg>
      );
  }
}

export function AuthInput({
  label,
  icon,
  type = "text",
  error,
  id,
  className = "",
  ...props
}: AuthInputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const resolvedType = isPassword && showPassword ? "text" : type;
  const inputId = id ?? label.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="space-y-1">
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <div
        className={`flex min-h-[48px] items-center gap-3 rounded-full border bg-white px-4 shadow-sm transition focus-within:ring-2 ${
          error
            ? "border-rose-400 focus-within:border-rose-500 focus-within:ring-rose-200"
            : "border-slate-200/90 focus-within:border-[#2EAB6F] focus-within:ring-[#2EAB6F]/20"
        }`}
      >
        <span className="shrink-0 text-slate-400" aria-hidden="true">
          <LeadingIcon icon={icon} />
        </span>

        <input
          id={inputId}
          type={resolvedType}
          aria-label={label}
          className={`w-full bg-transparent py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${className}`}
          {...props}
        />

        {isPassword ? (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? `Hide ${label}` : `Show ${label}`}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            {showPassword ? (
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            ) : (
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.94 17.94A10.94 10.94 0 0112 19c-6.4 0-10-7-10-7a18.45 18.45 0 015.06-5.94M9.9 4.24A10.94 10.94 0 0112 5c6.4 0 10 7 10 7a18.5 18.5 0 01-2.16 3.19M1 1l22 22" />
              </svg>
            )}
          </button>
        ) : null}
      </div>
      {error ? <p className="px-3 text-xs text-rose-600">{error}</p> : null}
    </div>
  );
}
