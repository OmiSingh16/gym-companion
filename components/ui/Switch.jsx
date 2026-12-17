'use client';

import { forwardRef, useId } from 'react';

const Switch = forwardRef(function Switch(
  { label, id: idProp, disabled, className = '', ...rest },
  ref
) {
  const autoId = useId();
  const id = idProp || autoId;

  return (
    <label
      htmlFor={id}
      className={`inline-flex items-center gap-3 cursor-pointer select-none py-2 ${className}`}
    >
      <span className="relative inline-flex">
        <input
          ref={ref}
          id={id}
          type="checkbox"
          role="switch"
          disabled={disabled}
          className="peer sr-only"
          {...rest}
        />
        <span
          className="w-9 h-5 rounded-full bg-[#2A2D34] transition-colors duration-[120ms]
            peer-checked:bg-accent
            peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2
            peer-focus-visible:outline-focus-ring
            peer-disabled:opacity-50"
        />
        <span
          className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-text-secondary
            transition-transform duration-[120ms]
            peer-checked:translate-x-4 peer-checked:bg-text-on-accent"
        />
      </span>
      {label && (
        <span className="text-body text-text-primary">{label}</span>
      )}
    </label>
  );
});

export default Switch;