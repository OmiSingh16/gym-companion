export default function ProgressBar({
  value = 0,
  max = 100,
  color = 'var(--accent)',
  label,
  valueLabel,
  showLabelRow = true,
  height = 6,
  className = '',
}) {
  const safeMax = max || 1;
  const pct = Math.max(0, Math.min(100, (value / safeMax) * 100));
  const over = value > safeMax;

  return (
    <div className={className}>
      {showLabelRow && (label || valueLabel) && (
        <div className="flex justify-between text-body-sm mb-1.5">
          <span className="text-text-secondary">{label}</span>
          <span className="text-text-primary tabular-nums">{valueLabel}</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label || 'Progress'}
        className="relative w-full rounded-full bg-bg-active overflow-hidden"
        style={{ height }}
      >
        <div
          className="h-full rounded-full transition-[width] duration-[260ms] ease-[cubic-bezier(0.2,0,0,1)]"
          style={{
            width: `${pct}%`,
            backgroundColor: over ? 'var(--warning)' : color,
          }}
        />
        {over && (
          <span
            aria-hidden="true"
            className="absolute right-0 top-0 bottom-0 w-[2px] bg-warning"
          />
        )}
      </div>
    </div>
  );
}