import { forwardRef, useId, useState } from 'react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';

const FormField = forwardRef(function FormField(
  {
    id,
    name,
    label,
    type = 'text',
    value,
    onChange,
    onBlur,
    error,
    icon: Icon,
    placeholder,
    autoComplete,
    required = false,
    multiline = false,
    rows = 3,
    hint,
    showPasswordToggle = false,
    maxLength,
    enterKeyHint,
    spellCheck,
    autoCapitalize,
    autoCorrect,
    disabled = false,
  },
  ref
) {
  const generatedId = useId();
  const fieldId = id || `${name}-${generatedId}`;
  const errorId = `${fieldId}-error`;
  const hintId = `${fieldId}-hint`;
  const [showPassword, setShowPassword] = useState(false);

  const isPasswordField = type === 'password' && showPasswordToggle;
  const resolvedType = isPasswordField && showPassword ? 'text' : type;

  // Link hint always (when present) and error only while actively shown
  const describedBy = [hint ? hintId : null, error ? errorId : null]
    .filter(Boolean)
    .join(' ') || undefined;

  const baseBorderClasses = error
    ? 'border-red-500 bg-red-50/60 dark:border-red-400 dark:bg-red-950/20 focus-within:border-red-500 focus-within:ring-red-500/20'
    : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/70 dark:hover:border-slate-600 focus-within:border-indigo-600 focus-within:bg-white dark:focus-within:border-indigo-400 dark:focus-within:bg-slate-800 focus-within:ring-indigo-500/20';

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={fieldId}
          className="block text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          {label}
          {required && (
            <span className="ml-1 text-red-500 dark:text-red-400" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {typeof maxLength === 'number' && multiline && (
          <span className="text-xs text-slate-400 dark:text-slate-500">
            {(value || '').length}/{maxLength}
          </span>
        )}
      </div>

      {hint && (
        <p id={hintId} className="text-xs text-slate-500 dark:text-slate-400">
          {hint}
        </p>
      )}

      <div
        className={`relative flex items-center rounded-xl border transition-[border-color,box-shadow] duration-200 focus-within:ring-4 ${baseBorderClasses}`}
      >
        {Icon && (
          <span
            className={`pointer-events-none flex items-center pl-3.5 ${
              multiline ? 'self-start pt-3.5' : ''
            } ${
              error
                ? 'text-red-500 dark:text-red-400'
                : 'text-slate-400 dark:text-slate-500'
            }`}
            aria-hidden="true"
          >
            <Icon className="h-[18px] w-[18px]" />
          </span>
        )}

        {multiline ? (
          <textarea
            ref={ref}
            id={fieldId}
            name={name}
            rows={rows}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            placeholder={placeholder}
            required={required}
            maxLength={maxLength}
            disabled={disabled}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={describedBy}
            className={`w-full resize-y bg-transparent py-3 text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500 ${
              Icon ? 'pl-2.5 pr-3.5' : 'px-3.5'
            }`}
          />
        ) : (
          <input
            ref={ref}
            id={fieldId}
            name={name}
            type={resolvedType}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            placeholder={placeholder}
            autoComplete={autoComplete}
            required={required}
            maxLength={maxLength}
            enterKeyHint={enterKeyHint}
            spellCheck={spellCheck}
            autoCapitalize={autoCapitalize}
            autoCorrect={autoCorrect}
            disabled={disabled}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={describedBy}
            className={`min-h-[48px] w-full bg-transparent py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500 ${
              Icon ? 'pl-2.5' : 'pl-3.5'
            } ${isPasswordField ? 'pr-12' : 'pr-3.5'}`}
          />
        )}

        {isPasswordField && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-pressed={showPassword}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-1.5 flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-indigo-300 cursor-pointer"
          >
            {showPassword ? (
              <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" />
            ) : (
              <Eye className="h-[18px] w-[18px]" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {error && (
        <p
          id={errorId}
          className="flex items-start gap-1.5 text-xs font-medium text-red-600 dark:text-red-400"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
});

export default FormField;
