'use client';

import { useEffect, useState } from 'react';
import { Timer, X } from 'lucide-react';

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

export default function RestTimer({ restTimer, onAdjust, onSkip }) {
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    if (!restTimer) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((restTimer.endsAt - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 0) {
        onSkip && onSkip();
      }
    };
    tick();
    const interval = setInterval(tick, 250);
    return () => clearInterval(interval);
  }, [restTimer, onSkip]);

  if (!restTimer) return null;

  const isDone = remaining <= 0;

  return (
    <div
      className="fixed z-toast bottom-20 md:bottom-6 right-3 md:right-6 bg-bg-elevated border border-border-strong rounded-lg shadow-popover px-4 py-3 flex items-center gap-3 min-w-[220px]"
      role="timer"
      aria-live="polite"
    >
      <Timer size={18} strokeWidth={1.75} className={isDone ? 'text-success' : 'text-accent'} aria-hidden="true" />
      <div className="flex-1">
        <p className="text-caption text-text-muted">Rest</p>
        <p className="text-h2 text-text-primary tabular-nums font-mono leading-none mt-0.5">
          {formatTime(remaining)}
        </p>
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onAdjust(-15)}
          className="h-8 px-2 rounded-md text-caption font-medium text-text-secondary hover:bg-bg-hover hover:text-text-primary"
        >
          -15s
        </button>
        <button
          type="button"
          onClick={() => onAdjust(15)}
          className="h-8 px-2 rounded-md text-caption font-medium text-text-secondary hover:bg-bg-hover hover:text-text-primary"
        >
          +15s
        </button>
        <button
          type="button"
          onClick={onSkip}
          aria-label="Skip rest"
          className="w-8 h-8 rounded-md inline-flex items-center justify-center text-text-muted hover:bg-bg-hover hover:text-text-primary"
        >
          <X size={16} strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}
