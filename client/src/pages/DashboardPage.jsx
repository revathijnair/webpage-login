import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  Clock,
  LogOut,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';

function formatDate(isoString, includeTime = false) {
  if (!isoString) return 'Just now';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Just now';

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...(includeTime ? { hour: 'numeric', minute: '2-digit' } : {}),
  });
}

function getProfileCompletion(user) {
  const fields = [
    user?.name,
    user?.email,
    user?.jobTitle,
    user?.location,
    user?.bio,
  ];
  const filled = fields.filter((f) => typeof f === 'string' && f.trim().length > 0).length;
  return Math.round((filled / fields.length) * 100);
}

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const completion = getProfileCompletion(user);

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  const summaryCards = [
    {
      label: 'Account Status',
      value: 'Active & Verified',
      detail: 'Authenticated with JWT session',
      icon: ShieldCheck,
      tone: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
    },
    {
      label: 'Profile Completion',
      value: `${completion}%`,
      detail: completion === 100 ? 'All profile details filled' : 'Add location & bio in Profile',
      icon: UserCheck,
      tone: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
      progress: completion,
    },
    {
      label: 'Member Since',
      value: formatDate(user?.createdAt),
      detail: 'Account registration date',
      icon: CalendarDays,
      tone: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    },
    {
      label: 'Last Sign-In',
      value: formatDate(user?.lastLoginAt, true),
      detail: 'Session persists on refresh',
      icon: Clock,
      tone: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
    },
  ];

  return (
    <DashboardLayout
      title="Dashboard"
      subtitle="Overview of your account status and workspace"
    >
      <div className="space-y-6">
        {/* Welcome Banner */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-700 p-6 text-white shadow-lg shadow-indigo-900/15 sm:p-8 dark:from-indigo-950 dark:via-indigo-900 dark:to-indigo-800">
          <div
            className="pointer-events-none absolute -top-12 -right-12 h-48 w-48 rounded-full bg-white/10 blur-2xl"
            aria-hidden="true"
          />

          <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-indigo-100 backdrop-blur-xs">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {user?.jobTitle || 'Product Member'}
              </span>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Welcome back, {user?.name}!
              </h2>
              <p className="max-w-xl text-sm text-indigo-100/90">
                Your session is active and protected. Review your summary metrics below or update your personal details anytime.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/profile"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-indigo-900 shadow-sm transition-all duration-200 hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>Edit Profile</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-xs transition-all duration-200 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </section>

        {/* Summary Cards */}
        <section aria-label="Account summary metrics">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {summaryCards.map((card) => {
              const Icon = card.icon;
              return (
                <article
                  key={card.label}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {card.label}
                    </p>
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${card.tone}`}
                    >
                      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                  </div>

                  <p className="mt-3 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                    {card.value}
                  </p>

                  {typeof card.progress === 'number' && (
                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-indigo-600 transition-all duration-500 dark:bg-indigo-400"
                        style={{ width: `${card.progress}%` }}
                      />
                    </div>
                  )}

                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    {card.detail}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Details Grid */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Account Snapshot */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Account Snapshot
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Your saved identity information from MongoDB
                </p>
              </div>
              <Link
                to="/profile"
                className="text-sm font-semibold text-indigo-700 hover:text-indigo-800 hover:underline dark:text-indigo-400 dark:hover:text-indigo-300"
              >
                Manage
              </Link>
            </div>

            <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  Email Address
                </dt>
                <dd className="mt-1 truncate text-sm font-semibold text-slate-900 dark:text-white">
                  {user?.email}
                </dd>
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                  Role / Title
                </dt>
                <dd className="mt-1 truncate text-sm font-semibold text-slate-900 dark:text-white">
                  {user?.jobTitle || 'Product Member'}
                </dd>
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  Location
                </dt>
                <dd className="mt-1 truncate text-sm font-semibold text-slate-900 dark:text-white">
                  {user?.location || 'Not set yet'}
                </dd>
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                  Profile Updated
                </dt>
                <dd className="mt-1 truncate text-sm font-semibold text-slate-900 dark:text-white">
                  {formatDate(user?.updatedAt, true)}
                </dd>
              </div>
            </dl>

            <div className="mt-4 rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Bio
              </p>
              <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">
                {user?.bio ||
                  'No bio added yet. Visit your Profile page to add a short introduction.'}
              </p>
            </div>
          </div>

          {/* Security & Session Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Security Checklist
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Active protections for your account
              </p>

              <ul className="mt-5 space-y-3 text-sm">
                <li className="flex items-start gap-2.5 text-slate-700 dark:text-slate-300">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>Password hashed with bcrypt</span>
                </li>
                <li className="flex items-start gap-2.5 text-slate-700 dark:text-slate-300">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>Signed JWT Bearer token active</span>
                </li>
                <li className="flex items-start gap-2.5 text-slate-700 dark:text-slate-300">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>Protected routes &amp; APIs enforced</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-all duration-200 hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-red-900/60 dark:hover:bg-red-950/40 dark:hover:text-red-300 cursor-pointer"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign out of session</span>
            </button>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
