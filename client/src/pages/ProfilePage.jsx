import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  FileText,
  Mail,
  MapPin,
  RotateCcw,
  Save,
  User,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import FormField from '../components/FormField';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import { validateProfileField } from '../utils/validators';

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();

  const [values, setValues] = useState({
    name: user?.name || '',
    email: user?.email || '',
    jobTitle: user?.jobTitle || '',
    location: user?.location || '',
    bio: user?.bio || '',
  });
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const nameRef = useRef(null);
  const emailRef = useRef(null);

  // Sync form state whenever user updates from server
  useEffect(() => {
    if (user) {
      setValues({
        name: user.name || '',
        email: user.email || '',
        jobTitle: user.jobTitle || '',
        location: user.location || '',
        bio: user.bio || '',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (serverError) setServerError('');
    if (successMessage) setSuccessMessage('');

    if (touched[name] || errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: validateProfileField(name, value),
      }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({
      ...prev,
      [name]: validateProfileField(name, value),
    }));
  };

  const handleReset = () => {
    if (!user) return;
    setValues({
      name: user.name || '',
      email: user.email || '',
      jobTitle: user.jobTitle || '',
      location: user.location || '',
      bio: user.bio || '',
    });
    setTouched({});
    setErrors({});
    setServerError('');
    setSuccessMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccessMessage('');

    const nextErrors = {
      name: validateProfileField('name', values.name),
      email: validateProfileField('email', values.email),
      jobTitle: validateProfileField('jobTitle', values.jobTitle),
      location: validateProfileField('location', values.location),
      bio: validateProfileField('bio', values.bio),
    };

    setTouched({
      name: true,
      email: true,
      jobTitle: true,
      location: true,
      bio: true,
    });
    setErrors(nextErrors);

    if (nextErrors.name) {
      nameRef.current?.focus();
      return;
    }
    if (nextErrors.email) {
      emailRef.current?.focus();
      return;
    }
    if (nextErrors.jobTitle || nextErrors.location || nextErrors.bio) {
      return;
    }

    setIsSaving(true);
    try {
      const response = await updateProfile({
        name: values.name.trim(),
        email: values.email.trim(),
        jobTitle: values.jobTitle.trim(),
        location: values.location.trim(),
        bio: values.bio.trim(),
      });
      setSuccessMessage(response.message || 'Profile updated successfully.');
    } catch (error) {
      const data = error.response?.data;
      if (data?.errors) {
        setErrors((prev) => ({ ...prev, ...data.errors }));
        if (data.errors.email) emailRef.current?.focus();
      }
      setServerError(data?.message || 'Could not update profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Profile"
      subtitle="View and update your personal account information"
    >
      <div className="space-y-6">
        {/* Profile Header Card */}
        <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-700 to-indigo-500 text-xl font-bold text-white shadow-md shadow-indigo-700/20">
              {getInitials(user?.name)}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {user?.name}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {user?.jobTitle || 'Product Member'}
                {user?.location ? ` · ${user.location}` : ''}
              </p>
              <p className="mt-0.5 text-xs font-medium text-indigo-700 dark:text-indigo-400">
                {user?.email}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
            Verified Account
          </span>
        </section>

        {/* Edit Details Form Card */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-6 border-b border-slate-100 pb-4 dark:border-slate-800">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Edit User Details
            </h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Changes are validated and saved directly to your MongoDB profile.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {serverError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{serverError}</span>
              </div>
            )}

            {successMessage && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{successMessage}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <FormField
                ref={nameRef}
                id="profile-name"
                name="name"
                label="Full name"
                type="text"
                value={values.name}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.name}
                icon={User}
                placeholder="Your full name"
                autoComplete="name"
                required
              />

              <FormField
                ref={emailRef}
                id="profile-email"
                name="email"
                label="Email address"
                type="email"
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.email}
                icon={Mail}
                placeholder="you@example.com"
                autoComplete="email"
                spellCheck={false}
                autoCapitalize="none"
                autoCorrect="off"
                required
              />

              <FormField
                id="profile-jobTitle"
                name="jobTitle"
                label="Role / Job title"
                type="text"
                value={values.jobTitle}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.jobTitle}
                icon={Briefcase}
                placeholder="e.g. Frontend Engineer"
                maxLength={80}
              />

              <FormField
                id="profile-location"
                name="location"
                label="Location"
                type="text"
                value={values.location}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.location}
                icon={MapPin}
                placeholder="e.g. Bengaluru, India"
                maxLength={80}
              />
            </div>

            <FormField
              id="profile-bio"
              name="bio"
              label="Bio"
              value={values.bio}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.bio}
              icon={FileText}
              placeholder="Write a short introduction about yourself..."
              multiline
              rows={4}
              maxLength={300}
            />

            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-end">
              <button
                type="button"
                onClick={handleReset}
                disabled={isSaving}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-all duration-200 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reset</span>
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-700/20 transition-all duration-200 hover:bg-indigo-800 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-500 cursor-pointer"
              >
                {isSaving ? (
                  <>
                    <Spinner className="h-4 w-4" label="Saving profile" />
                    <span>Saving changes...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>Save changes</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      </div>
    </DashboardLayout>
  );
}
