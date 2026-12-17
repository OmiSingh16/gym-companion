'use client';

import { Minus, Plus } from 'lucide-react';

export default function Stepper({
  value,
  onChange,
  min = 0,
  max = 999,
  step = 1,
  label,
  unit,
  size = 'md',
  className = '',
}) {
  const num = Number(value) || 0;

  const clamp = (n) => Math.min(Math.max(n, min), max);

  const dec = () => onChange(clamp(num - step));
  const inc = () => onChange(clamp(num + step));

  const btnSize = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10 md:w-10 md:h-10 h-11 md:h-10';
  const valueWidth = size === 'sm' ? 'w-10' : 'w-12';

  return (
    <div className={`inline-flex items-center gap-1 ${className}`}>
      <button
        type="button"
        onClick={dec}
        aria-label={`Decrease ${label || 'value'}`}
        disabled={num <= min}
        className={`${btnSize} rounded-md bg-bg-elevated border border-border text-text-primary
          inline-flex items-center justify-center
          hover:bg-bg-hover hover:border-border-strong active:bg-bg-active
          disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-[120ms]`}
      >
        <Minus size={16} strokeWidth={1.75} aria-hidden="true" />
      </button>
      <div
        role="spinbutton"
        aria-valuenow={num}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-label={label}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp') { e.preventDefault(); inc(); }
          if (e.key === 'ArrowDown') { e.preventDefault(); dec(); }
        }}
        className={`${valueWidth} text-center text-stat-sm text-text-primary tabular-nums select-none`}
      >
        {num}
        {unit && (
          <span className="text-caption text-text-muted ml-0.5">{unit}</span>
        )}
      </div>
      <button
        type="button"
        onClick={inc}
        aria-label={`Increase ${label || 'value'}`}
        disabled={num >= max}
        className={`${btnSize} rounded-md bg-bg-elevated border border-border text-text-primary
          inline-flex items-center justify-center
          hover:bg-bg-hover hover:border-border-strong active:bg-bg-active
          disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-[120ms]`}
      >
        <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
      </button>
    </div>
  );
}