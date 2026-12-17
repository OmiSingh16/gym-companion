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

const Textarea = forwardRef(function Textarea(
  { label, helper, error, required, rows = 4, surface = 'card', id: idProp, className = '', ...rest },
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
      <textarea
        ref={ref}
        id={id}
        rows={rows}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={`w-full min-h-[96px] rounded-md border text-body text-text-primary placeholder:text-text-muted px-3 py-2 resize-y transition-colors duration-[120ms] focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed ${SURFACE[surface] || SURFACE.card} ${error ? 'border-error focus:border-error focus:shadow-error-input' : 'border-border-input hover:border-[#7B8190] focus:border-accent focus:shadow-focus-input'}`}
        {...rest}
      />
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

export default Textarea;
