import { Link } from 'react-router-dom';

/**
 * Shared layout shell for authentication pages (Login, Register, Forgot/Reset Password).
 */
export function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="mx-auto flex w-full max-w-[440px] flex-col justify-center py-4 sm:py-8 md:py-10">
      <div className="mb-6 flex justify-center">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 text-neutral-900 transition hover:opacity-90"
          aria-label="HireSphere home"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(10,10,10,0.12)]">
            H
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-neutral-900">
            HireSphere
          </span>
        </Link>
      </div>

      <div className="rounded-2xl border border-neutral-200/90 bg-white p-6 shadow-[0_1px_3px_rgba(10,10,10,0.04),0_12px_32px_-8px_rgba(10,10,10,0.06)] sm:p-8">
        <div className="mb-6">
          <h1 className="text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1.5 text-sm leading-relaxed text-neutral-500">
              {subtitle}
            </p>
          )}
        </div>

        {children}

        {footer && (
          <div className="mt-6 border-t border-neutral-100 pt-5 text-center text-sm text-neutral-600">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Minimal inline spinner for loading buttons.
 */
export function Spinner({ className = 'h-4 w-4' }) {
  return (
    <svg
      className={`animate-spin ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path
        className="opacity-85"
        fill="currentColor"
        d="M4 12a8 8 0 0 1 8-8v3a5 5 0 0 0-5 5H4z"
      />
    </svg>
  );
}

/**
 * Inline error banner for auth forms.
 */
export function FormError({ message }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50/80 px-3.5 py-2.5 text-sm text-rose-700"
    >
      <svg
        className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
      <span>{message}</span>
    </div>
  );
}
