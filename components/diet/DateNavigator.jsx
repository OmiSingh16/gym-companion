
'use client';

import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import IconButton from '@/components/ui/IconButton';
import { toISODate, formatShortDate } from '@/lib/utils';

function addDays(dateStr, days) {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export default function DateNavigator({ dateISO, onChange }) {
  const todayISO = toISODate();
  const isToday = dateISO === todayISO;

  const label = isToday
    ? 'Today'
    : formatShortDate(new Date(dateISO + 'T00:00:00'));

  // 7-day strip (for mobile)
  const stripDays = [];
  const base = new Date(dateISO + 'T00:00:00');
  for (let i = -3; i <= 3; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    stripDays.push({
      iso: toISODate(d),
      day: d.toLocaleDateString('en-US', { weekday: 'short' }),
      num: d.getDate(),
      isToday: toISODate(d) === todayISO,
    });
  }

  return (
    <>
      {/* Desktop: prev + label + next */}
      <div className="hidden md:flex items-center gap-2">
        <IconButton
          icon={ChevronLeft}
          label="Previous day"
          onClick={() => onChange(addDays(dateISO, -1))}
        />
        <button
          type="button"
          onClick={() => onChange(todayISO)}
          className="h-10 px-3 rounded-md bg-bg-elevated border border-border hover:bg-bg-hover text-body text-text-primary font-medium transition-colors duration-[120ms] inline-flex items-center gap-2"
        >
          <Calendar size={16} strokeWidth={1.75} className="text-text-muted" aria-hidden="true" />
          {label}
        </button>
        <IconButton
          icon={ChevronRight}
          label="Next day"
          onClick={() => onChange(addDays(dateISO, 1))}
        />
      </div>

      {/* Mobile: 7-day strip */}
      <div className="md:hidden flex gap-1.5 overflow-x-auto -mx-4 px-4 pb-1 [&::-webkit-scrollbar]:hidden">
        {stripDays.map((d) => {
          const active = d.iso === dateISO;
          return (
            <button
              key={d.iso}
              type="button"
              onClick={() => onChange(d.iso)}
              className={
                'shrink-0 w-12 h-14 rounded-lg border flex flex-col items-center justify-center gap-0.5 transition-colors duration-[120ms] ' +
                (active
                  ? 'bg-bg-active border-accent-border text-text-primary'
                  : 'bg-bg-secondary border-border text-text-secondary')
              }
            >
              <span className="text-caption">{d.day}</span>
              <span className="text-body font-semibold tabular-nums leading-none">
                {d.num}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}
