'use client';

import { forwardRef, useId } from 'react';
import { Check } from 'lucide-react';

const Checkbox = forwardRef(function Checkbox(
  { label, id: idProp, disabled, className = '', ...rest },
  ref
) {
  const autoId = useId();
  const id = idProp || autoId;

  return (
    <label
      htmlFor={id}
      className={`inline-flex items-center gap-2.5 cursor-pointer select-none py-2 ${className}`}
    >
      <span className="relative inline-flex items-center justify-center">
        <input
          ref={ref}
          id={id}
          type="checkbox"
          disabled={disabled}
          className="peer sr-only"
          {...rest}
        />
        <span
          className="w-[18px] h-[18px] rounded-xs border border-border-input bg-bg-secondary
            flex items-center justify-center transition-colors duration-[120ms]
            peer-checked:bg-accent peer-checked:border-accent
            peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2
            peer-focus-visible:outline-focus-ring
            peer-disabled:opacity-50"
        >
          <Check
            size={12}
            strokeWidth={3}
            className="text-text-on-accent opacity-0 peer-checked:opacity-100"
            aria-hidden="true"
          />
        </span>
      </span>
      {label && (
        <span className="text-body text-text-primary">{label}</span>
      )}
    </label>
  );
});

export default Checkbox;