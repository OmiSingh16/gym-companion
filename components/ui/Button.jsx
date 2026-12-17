'use client';

import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary: 'bg-accent text-text-on-accent border-transparent hover:bg-accent-hover active:bg-accent-pressed active:scale-[0.98] disabled:bg-[#2A2D34] disabled:text-text-disabled',
  secondary: 'bg-bg-elevated text-text-primary border-border hover:bg-bg-hover hover:border-border-strong active:bg-bg-active active:scale-[0.98] disabled:bg-bg-elevated disabled:text-text-disabled disabled:border-border',
  ghost: 'bg-transparent text-text-secondary border-transparent hover:bg-bg-hover hover:text-text-primary active:bg-bg-active active:scale-[0.98] disabled:text-text-disabled',
  destructive: 'bg-error-subtle text-error border-error-border hover:bg-[#3A1B1F] active:scale-[0.98] disabled:bg-bg-elevated disabled:text-text-disabled disabled:border-border',
  'destructive-solid': 'bg-error text-text-on-accent border-transparent hover:bg-error-hover active:scale-[0.98] disabled:bg-bg-elevated disabled:text-text-disabled',
  link: 'bg-transparent text-info border-transparent hover:underline active:opacity-80 disabled:text-text-disabled',
};

const SIZES = {
  sm: { cls: 'h-8 px-3 text-body-sm gap-2 rounded-sm', icon: 16 },
  md: { cls: 'h-10 px-4 text-body gap-2 rounded-md', icon: 18 },
  lg: { cls: 'h-12 px-5 text-[15px] gap-2 rounded-md', icon: 20 },
};

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  icon: Icon,
  iconRight: IconRight,
  children,
  className = '',
  type = 'button',
  ...rest
}) {
  const v = VARIANTS[variant] || VARIANTS.primary;
  const s = SIZES[size] || SIZES.md;
  const isDisabled = disabled || loading;
  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center font-semibold whitespace-nowrap border transition-[background-color,border-color,transform] duration-[120ms] disabled:cursor-not-allowed disabled:transform-none ${v} ${s.cls} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {loading ? (
        <Loader2 size={s.icon} strokeWidth={2} className="animate-spin" aria-hidden="true" />
      ) : Icon ? (
        <Icon size={s.icon} strokeWidth={1.75} aria-hidden="true" />
      ) : null}
      {children}
      {IconRight && !loading ? (
        <IconRight size={s.icon} strokeWidth={1.75} aria-hidden="true" />
      ) : null}
    </button>
  );
}
