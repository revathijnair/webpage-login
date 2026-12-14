import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Lock, Mail, User } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import FormField from '../components/FormField';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import {
  validateConfirmPassword,
  validateEmail,
  validateName,
  validatePassword,
} from '../utils/validators';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmRef = useRef(null);

  const validateField = (fieldName, fieldValue, allValues = values) => {
    if (fieldName === 'name') return validateName(fieldValue);
    if (fieldName === 'email') return validateEmail(fieldValue);
    if (fieldName === 'password') return validatePassword(fieldValue);
    if (fieldName === 'confirmPassword') {
      return validateConfirmPassword(fieldValue, allValues.password);
    }
    return '';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextValues = { ...values, [name]: value };
    setValues(nextValues);
    if (serverError) setServerError('');

    if (touched[name] || errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: validateField(name, value, nextValues),
      }));
    }

    // Re-check confirmPassword if password changes and confirmPassword was already interacted with
    if (name === 'password' && (touched.confirmPassword || errors.confirmPassword)) {
      setErrors((prev) => ({
        ...prev,
        confirmPassword: validateConfirmPassword(nextValues.confirmPassword, value),
      }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    if (!value && !touched[name]) return;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({
      ...prev,
      [name]: validateField(name, value, values),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const nextErrors = {
      name: validateName(values.name),
      email: validateEmail(values.email),
      password: validatePassword(values.password),
      confirmPassword: validateConfirmPassword(values.confirmPassword, values.password),
    };

    setTouched({
      name: true,
      email: true,
      password: true,
      confirmPassword: true,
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
    if (nextErrors.password) {
      passwordRef.current?.focus();
      return;
    }
    if (nextErrors.confirmPassword) {
      confirmRef.current?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      await register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        confirmPassword: values.confirmPassword,
      });
      navigate('/dashboard', { replace: true });
    } catch (error) {
      const data = error.response?.data;
      if (data?.errors) {
        setErrors((prev) => ({ ...prev, ...data.errors }));
        if (data.errors.email) emailRef.current?.focus();
      }
      setServerError(
        data?.message || 'Unable to create your account. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join the portal in less than a minute"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        <FormField
          ref={nameRef}
          id="register-name"
          name="name"
          label="Full name"
          type="text"
          value={values.name}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.name}
          icon={User}
          placeholder="e.g. Priya Nair"
          autoComplete="name"
          enterKeyHint="next"
          required
        />

        <FormField
          ref={emailRef}
          id="register-email"
          name="email"
          label="Email address"
          type="email"
          value={values.email}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.email}
          icon={Mail}
          placeholder="you@example.com"
          autoComplete="username"
          spellCheck={false}
          autoCapitalize="none"
          autoCorrect="off"
          enterKeyHint="next"
          required
        />

        <FormField
          ref={passwordRef}
          id="register-password"
          name="password"
          label="Password"
          type="password"
          value={values.password}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.password}
          icon={Lock}
          hint="Must be at least 6 characters."
          placeholder="Create a password"
          autoComplete="new-password"
          enterKeyHint="next"
          showPasswordToggle
          required
        />

        <FormField
          ref={confirmRef}
          id="register-confirm-password"
          name="confirmPassword"
          label="Confirm password"
          type="password"
          value={values.confirmPassword}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.confirmPassword}
          icon={Lock}
          placeholder="Re-enter your password"
          autoComplete="new-password"
          enterKeyHint="done"
          showPasswordToggle
          required
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-700/25 transition-all duration-200 hover:bg-indigo-800 hover:shadow-lg hover:shadow-indigo-700/30 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-500 cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Spinner className="h-4 w-4" label="Creating account" />
              <span>Creating account...</span>
            </>
          ) : (
            <>
              <span>Create account</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </button>

        <p className="pt-1 text-center text-sm text-slate-600 dark:text-slate-400">
          Already have an account?{' '}
          <Link
            to="/"
            className="inline-block whitespace-nowrap font-semibold text-indigo-700 underline-offset-4 hover:text-indigo-800 hover:underline focus-visible:outline-2 focus-visible:outline-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
