'use client';

export default function IconButton({
  icon: Icon,
  label,
  size = 'md',
  variant = 'ghost',
  pressed,
  className = '',
  iconSize,
  ...rest
}) {
  const dims = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-10 h-10';
  const defaultIcon = size === 'sm' ? 16 : size === 'lg' ? 20 : 18;
  const actualIcon = iconSize || defaultIcon;
  const styles = variant === 'ghost'
    ? 'bg-transparent text-text-secondary hover:bg-bg-hover hover:text-text-primary active:bg-bg-active'
    : variant === 'secondary'
    ? 'bg-bg-elevated text-text-primary border border-border hover:bg-bg-hover hover:border-border-strong'
    : 'bg-accent text-text-on-accent hover:bg-accent-hover';
  const pressedStyles = pressed === true ? 'bg-accent-subtle text-accent hover:bg-accent-subtle' : '';
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed === undefined ? undefined : pressed}
      className={`inline-flex items-center justify-center rounded-md transition-colors duration-[120ms] ${dims} ${styles} ${pressedStyles} ${className}`}
      {...rest}
    >
      <Icon size={actualIcon} strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}
