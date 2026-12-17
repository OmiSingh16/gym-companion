'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext({ toast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const COLORS = {
  success: 'text-success',
  error: 'text-error',
  warning: 'text-warning',
  info: 'text-info',
};

let counter = 0;

function ToastItem({ t, onDismiss, onMouseEnter, onMouseLeave }) {
  const Icon = ICONS[t.variant] || ICONS.info;
  const color = COLORS[t.variant] || COLORS.info;
  const isError = t.variant === 'error';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className="bg-bg-elevated rounded-lg shadow-toast border border-border-strong px-4 py-3 flex items-start gap-3 min-w-[280px] max-w-[420px] w-full pointer-events-auto"
    >
      <Icon size={20} strokeWidth={1.75} className={`${color} shrink-0 mt-0.5`} aria-hidden="true" />
      <div className="flex-1 min-w-0">
        {t.title && <p className="text-body text-text-primary font-medium">{t.title}</p>}
        {t.description && (
          <p className="text-body-sm text-text-secondary mt-0.5">{t.description}</p>
        )}
        {t.action && (
          <button
            type="button"
            onClick={() => {
              t.action.onClick?.();
              onDismiss();
            }}
            className="mt-1.5 text-body-sm font-medium text-info hover:underline"
          >
            {t.action.label}
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="w-6 h-6 rounded-md inline-flex items-center justify-center text-text-muted hover:bg-bg-hover hover:text-text-primary shrink-0"
      >
        <X size={14} strokeWidth={1.75} />
      </button>
    </div>
  );
}

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  const remove = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const toast = useCallback(
    (opts = {}) => {
      const id = ++counter;
      const variant = opts.variant || 'info';
      const duration = opts.duration ?? (variant === 'error' ? 0 : opts.action ? 6000 : 4000);
      const item = { id, variant, ...opts };
      setToasts((prev) => [...prev, item].slice(-3));

      if (duration > 0) {
        const timer = setTimeout(() => remove(id), duration);
        timers.current.set(id, timer);
      }
      return id;
    },
    [remove]
  );

  const pause = (id) => {
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  };

  const resume = (id) => {
    const t = toasts.find((x) => x.id === id);
    if (!t) return;
    const variant = t.variant || 'info';
    const duration = variant === 'error' ? 0 : t.action ? 6000 : 4000;
    if (duration > 0) {
      const timer = setTimeout(() => remove(id), duration);
      timers.current.set(id, timer);
    }
  };

  useEffect(() => {
    return () => {
      timers.current.forEach((t) => clearTimeout(t));
      timers.current.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ toast, dismiss: remove }}>
      {children}

      {/* Toast container — desktop bottom-right, mobile top full-width */}
      <div
        role="region"
        aria-label="Notifications"
        aria-live="polite"
        className="fixed z-toast pointer-events-none top-3 left-3 right-3 md:top-auto md:left-auto md:right-6 md:bottom-6 flex flex-col gap-2 items-stretch md:items-end"
      >
        {toasts.map((t) => (
          <ToastItem
            key={t.id}
            t={t}
            onDismiss={() => remove(t.id)}
            onMouseEnter={() => pause(t.id)}
            onMouseLeave={() => resume(t.id)}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}