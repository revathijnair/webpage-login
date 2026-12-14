import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';
import { useAuth } from '../context/AuthContext';

export default function NotFoundPage() {
  const { isAuthenticated } = useAuth();
  const targetPath = isAuthenticated ? '/dashboard' : '/';
  const targetLabel = isAuthenticated ? 'Back to Dashboard' : 'Back to Login';

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12 text-center dark:bg-slate-950">
      <div className="absolute top-6 right-6">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md animate-fade-slide-up rounded-2xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/40">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </div>

        <p className="mt-5 text-sm font-semibold uppercase tracking-widest text-indigo-700 dark:text-indigo-400">
          404 Error
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Page not found
        </h1>
        <p className="mt-2.5 text-sm text-slate-500 dark:text-slate-400">
          The page you are looking for doesn&apos;t exist or may have been moved.
        </p>

        <Link
          to={targetPath}
          className="mt-6 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-700/20 transition-all duration-200 hover:bg-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-500"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{targetLabel}</span>
        </Link>
      </div>
    </div>
  );
}
