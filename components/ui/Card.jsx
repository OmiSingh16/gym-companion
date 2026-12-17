export default function Card({ as: Comp = 'div', interactive = false, padding = 'md', className = '', children, ...rest }) {
  const pad = padding === 'sm' ? 'p-4' : padding === 'none' ? '' : 'p-4 md:p-5';
  const interactiveCls = interactive
    ? 'cursor-pointer transition-colors duration-[120ms] hover:bg-bg-elevated hover:border-border-strong active:scale-[0.995]'
    : '';
  return (
    <Comp className={`bg-bg-card border border-border rounded-lg ${pad} ${interactiveCls} ${className}`} {...rest}>
      {children}
    </Comp>
  );
}

export function StatCard({ label, value, unit, delta, deltaTone, minHeight = 112 }) {
  return (
    <div className="bg-bg-card border border-border rounded-lg p-4 md:p-5 flex flex-col justify-between" style={{ minHeight }}>
      <p className="text-caption text-text-muted">{label}</p>
      <div className="mt-2 flex items-baseline gap-1.5">
        <span className="text-stat-lg text-text-primary tabular-nums">{value}</span>
        {unit && <span className="text-caption text-text-muted">{unit}</span>}
      </div>
      {delta && (
        <p className={`text-caption mt-2 ${deltaTone === 'success' ? 'text-success' : deltaTone === 'error' ? 'text-error' : 'text-text-secondary'}`}>
          {delta}
        </p>
      )}
    </div>
  );
}
