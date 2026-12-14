import { ShieldCheck } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-800 px-4 py-6 sm:px-6 lg:px-8 dark:from-slate-950 dark:via-indigo-950 dark:to-slate-900">
      {/* Subtle decorative radial glow */}
      <div
        className="pointer-events-none absolute -top-28 -left-24 h-80 w-80 rounded-full bg-indigo-500/25 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-24 -bottom-28 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl"
        aria-hidden="true"
      />

      {/* Top bar with brand mark and dark mode toggle */}
      <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between">
        <div className="flex items-center gap-2.5 text-white">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 shadow-sm ring-1 ring-white/25 backdrop-blur-md">
            <ShieldCheck className="h-5 w-5 text-indigo-200" aria-hidden="true" />
          </span>
          <div>
            <span className="text-lg font-semibold tracking-tight">IndigoAuth</span>
            <span className="hidden text-xs text-indigo-200/80 sm:block">
              Identity &amp; Workspace Portal
            </span>
          </div>
        </div>

        <ThemeToggle variant="glass" />
      </header>

      {/* Centered auth card */}
      <main className="relative z-10 mx-auto my-8 w-full max-w-md animate-fade-slide-up">
        <div className="rounded-2xl border border-white/20 bg-white p-6 shadow-2xl shadow-indigo-950/35 sm:p-8 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/50">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          </div>

          {children}
        </div>
      </main>

      <footer className="relative z-10 text-center text-xs text-indigo-200/75">
        Secured with JWT &amp; bcrypt encryption
      </footer>
    </div>
  );
}
