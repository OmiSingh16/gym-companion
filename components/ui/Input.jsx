'use client';

import { forwardRef, useId } from 'react';
import { AlertCircle } from 'lucide-react';

const SURFACE = {
  card: 'bg-bg-secondary',
  secondary: 'bg-bg-secondary',
  elevated: 'bg-bg-card',
  modal: 'bg-bg-card',
  page: 'bg-bg-card',
};

const Input = forwardRef(function Input(
  { label, helper, error, required, leadingIcon: LeadingIcon, trailingUnit, surface = 'card', id: idProp, className = '', inputClassName = '', ...rest },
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
        <label htmlFor={id} className="block text-body-sm font-medium text-text-primary mb-1.5">
          {label}
          {required && <span className="text-caption text-text-muted ml-1">(required)</span>}
        </label>
      )}
      <div className="relative">
        {LeadingIcon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none">
            <LeadingIcon size={16} strokeWidth={1.75} aria-hidden="true" />
          </span>
        )}
        <input
          ref={ref}
          id={id}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={`w-full h-12 md:h-10 rounded-md border text-body text-text-primary placeholder:text-text-muted transition-colors duration-[120ms] focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed ${SURFACE[surface] || SURFACE.card} ${LeadingIcon ? 'pl-9' : 'pl-3'} ${trailingUnit ? 'pr-12' : 'pr-3'} ${error ? 'border-error focus:border-error focus:shadow-error-input' : 'border-border-input hover:border-[#7B8190] focus:border-accent focus:shadow-focus-input'} ${inputClassName}`}
          {...rest}
        />
        {trailingUnit && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-caption text-text-muted pointer-events-none tabular-nums">
            {trailingUnit}
          </span>
        )}
      </div>
      {error ? (
        <p id={errorId} className="mt-1.5 text-caption text-error inline-flex items-center gap-1">
          <AlertCircle size={14} strokeWidth={1.75} aria-hidden="true" />
          {error}
        </p>
      ) : helper ? (
        <p id={helperId} className="mt-1.5 text-caption text-text-muted">{helper}</p>
      ) : null}
    </div>
  );
});

export default Input;
