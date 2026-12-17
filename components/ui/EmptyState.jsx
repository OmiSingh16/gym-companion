export default function EmptyState({
  icon: Icon,
  title,
  description,
  primaryAction,
  secondaryAction,
  compact = false,
  className = '',
}) {
  if (compact) {
    return (
      <div className={`text-center py-6 ${className}`}>
        {Icon && (
          <div className="inline-flex text-text-muted mb-3">
            <Icon size={24} strokeWidth={1.75} />
          </div>
        )}
        <p className="text-body text-text-primary font-medium">{title}</p>
        {description && (
          <p className="text-body-sm text-text-secondary mt-1 max-w-xs mx-auto">{description}</p>
        )}
        {primaryAction && <div className="mt-4">{primaryAction}</div>}
      </div>
    );
  }

  return (
    <div className={`text-center py-12 md:py-16 max-w-sm mx-auto ${className}`}>
      {Icon && (
        <div className="inline-flex w-14 h-14 rounded-full bg-bg-elevated items-center justify-center text-text-muted mb-4">
          <Icon size={32} strokeWidth={1.75} />
        </div>
      )}
      <h3 className="text-h3 text-text-primary">{title}</h3>
      {description && (
        <p className="text-body text-text-secondary mt-1">{description}</p>
      )}
      {(primaryAction || secondaryAction) && (
        <div className="mt-5 flex flex-col md:flex-row md:justify-center gap-2">
          {primaryAction}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}