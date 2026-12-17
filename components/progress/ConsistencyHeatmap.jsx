'use client';

import { useMemo } from 'react';
import { toISODate } from '@/lib/utils';

function intensityFor(count) {
  if (count === 0) return 0;
  if (count === 1) return 1;
  if (count === 2) return 2;
  if (count === 3) return 3;
  return 4;
}

const OPACITIES = [0, 0.2, 0.4, 0.7, 1];

export default function ConsistencyHeatmap({ sessions }) {
  const data = useMemo(() => {
    // Last 12 weeks, ending today
    const now = new Date();
    const day = now.getDay();
    const mondayOffset = day === 0 ? -6 : 1 - day;
    const thisMonday = new Date(now);
    thisMonday.setDate(now.getDate() + mondayOffset);
    const startMonday = new Date(thisMonday);
    startMonday.setDate(thisMonday.getDate() - 11 * 7);

    const dates = new Set(sessions.map((s) => s.date));
    const weeks = [];
    for (let w = 0; w < 12; w++) {
      const monday = new Date(startMonday);
      monday.setDate(startMonday.getDate() + w * 7);
      const weekDays = [];
      for (let d = 0; d < 7; d++) {
        const date = new Date(monday);
        date.setDate(monday.getDate() + d);
        const iso = toISODate(date);
        weekDays.push({
          iso,
          active: dates.has(iso),
          intensity: intensityFor(dates.has(iso) ? 1 : 0),
          future: date > now,
        });
      }
      weeks.push(weekDays);
    }
    return weeks;
  }, [sessions]);

  // month labels
  const monthLabels = useMemo(() => {
    const labels = [];
    let lastMonth = -1;
    for (const week of data) {
      const firstDay = new Date(week[0].iso + 'T00:00:00');
      const month = firstDay.getMonth();
      if (month !== lastMonth) {
        labels.push(firstDay.toLocaleDateString('en-US', { month: 'short' }));
        lastMonth = month;
      } else {
        labels.push('');
      }
    }
    return labels;
  }, [data]);

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <p className="text-caption text-text-muted">Last 12 weeks</p>
        <div className="flex items-center gap-1 text-caption text-text-muted">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className="w-3 h-3 rounded-sm"
              style={{
                backgroundColor:
                  i === 0 ? 'var(--bg-active)' : 'var(--accent)',
                opacity: i === 0 ? 1 : OPACITIES[i],
              }}
            />
          ))}
          <span>More</span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="flex gap-1" style={{ minWidth: 12 * 16 }}>
          {data.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-1">
              {week.map((d) => (
                <div
                  key={d.iso}
                  title={d.iso}
                  className="w-3.5 h-3.5 rounded-sm"
                  style={{
                    backgroundColor: d.active ? 'var(--accent)' : 'var(--bg-active)',
                    opacity: d.future ? 0.3 : 1,
                  }}
                />
              ))}
            </div>
          ))}
        </div>
        <div className="flex gap-1 mt-2 text-caption text-text-muted" style={{ minWidth: 12 * 16 }}>
          {monthLabels.map((m, i) => (
            <div key={i} className="w-4 text-center text-[10px]">
              {m}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
