'use client';

import { forwardRef, useId } from 'react';
import { ChevronDown, AlertCircle } from 'lucide-react';

const SURFACE = {
  card: 'bg-bg-secondary',
  secondary: 'bg-bg-secondary',
  elevated: 'bg-bg-card',
  modal: 'bg-bg-card',
  page: 'bg-bg-card',
};

const Select = forwardRef(function Select(
  {
    label,
    helper,
    error,
    required,
    options = [],
    placeholder,
    surface = 'card',
    id: idProp,
    className = '',
    children,
    ...rest
  },
  ref
) {
  const autoId = useId();
  const id = idProp || autoId;
  const errorId = error ? `${id}-err` : undefined;
  const helperId = helper ? `${id}-help` : undefined;
  const describedBy = [errorId, helperId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="block text-body-sm font-medium text-text-primary mb-1.5"
        >
          {label}
          {required && (
            <span className="text-caption text-text-muted ml-1">(required)</span>
          )}
        </label>
      )}
      <div className="relative">
        <select
          ref={ref}
          id={id}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={`w-full h-12 md:h-10 rounded-md border text-body text-text-primary
            appearance-none pl-3 pr-9 transition-colors duration-[120ms]
            focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed
            ${SURFACE[surface] || SURFACE.card}
            ${
              error
                ? 'border-error focus:border-error focus:shadow-error-input'
                : 'border-border-input hover:border-[#7B8190] focus:border-accent focus:shadow-focus-input'
            }`}
          {...rest}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.length > 0
            ? options.map((opt) => {
                const value = typeof opt === 'string' ? opt : opt.value;
                const label = typeof opt === 'string' ? opt : opt.label;
                return (
                  <option key={value} value={value}>
                    {label}
                  </option>
                );
              })
            : children}
        </select>
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none">
          <ChevronDown size={16} strokeWidth={1.75} aria-hidden="true" />
        </span>
      </div>
      {error ? (
        <p
          id={errorId}
          className="mt-1.5 text-caption text-error inline-flex items-center gap-1"
        >
          <AlertCircle size={14} strokeWidth={1.75} aria-hidden="true" />
          {error}
        </p>
      ) : helper ? (
        <p id={helperId} className="mt-1.5 text-caption text-text-muted">
          {helper}
        </p>
      ) : null}
    </div>
  );
});

export default Select;