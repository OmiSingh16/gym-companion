export default function Badge({ variant = 'neutral', pill = true, dotColor, icon: Icon, children, className = '' }) {
  const variants = {
    neutral: 'bg-bg-elevated text-text-secondary border-border',
    accent: 'bg-accent-subtle text-accent border-accent-border',
    success: 'bg-success-subtle text-success border-success-border',
    warning: 'bg-warning-subtle text-warning border-warning-border',
    error: 'bg-error-subtle text-error border-error-border',
    info: 'bg-info-subtle text-info border-info-border',
  };
  const cls = variants[variant] || variants.neutral;
  const radius = pill ? 'rounded-full' : 'rounded-sm';
  return (
    <span className={`inline-flex items-center gap-1 h-[22px] px-2 text-caption font-medium border ${radius} ${cls} ${className}`}>
      {dotColor && <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: dotColor }} aria-hidden="true" />}
      {Icon && <Icon size={12} strokeWidth={1.75} aria-hidden="true" />}
      {children}
    </span>
  );
}
