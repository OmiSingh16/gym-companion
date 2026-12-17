'use client';

import { useRef } from 'react';

export default function Segmented({ value, onChange, options, className = '' }) {
  const containerRef = useRef(null);

  const handleKeyDown = (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const idx = options.findIndex((o) => o.value === value);
    let next = idx;
    if (e.key === 'ArrowLeft') next = (idx - 1 + options.length) % options.length;
    else if (e.key === 'ArrowRight') next = (idx + 1) % options.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = options.length - 1;
    onChange(options[next].value);
    const buttons = containerRef.current?.querySelectorAll('[role="radio"]');
    buttons?.[next]?.focus();
  };

  return (
    <div
      ref={containerRef}
      role="radiogroup"
      onKeyDown={handleKeyDown}
      className={`inline-flex bg-bg-secondary border border-border rounded-full p-[3px] ${className}`}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(opt.value)}
            className={`h-[30px] px-3.5 rounded-full text-body-sm font-medium whitespace-nowrap transition-colors duration-[120ms] ${
              active
                ? 'bg-bg-active text-text-primary'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}