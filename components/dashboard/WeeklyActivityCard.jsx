'use client';

import { useState } from 'react';
import Card from '@/components/ui/Card';
import Segmented from '@/components/ui/Segmented';
import { formatNumber } from '@/lib/utils';

export default function WeeklyActivityCard({ weekly }) {
  const [metric, setMetric] = useState('sessions');

  const max = Math.max(
    1,
    ...weekly.days.map((d) => (metric === 'sessions' ? (d.hasSession ? 1 : 0) : d.volume || 0))
  );

  const volumeT = weekly.totalVolume >= 1000
    ? (weekly.totalVolume / 1000).toFixed(1) + ' t'
    : formatNumber(weekly.totalVolume) + ' kg';

  const hours = Math.floor(weekly.activeMinutes / 60);
  const mins = weekly.activeMinutes % 60;
  const activeLabel = hours > 0 ? `${hours} h ${mins} m` : `${mins} m`;

  const sessionsLabel = weekly.sessionsPlanned > 0
    ? weekly.sessionsCompleted + '/' + weekly.sessionsPlanned
    : String(weekly.sessionsCompleted);

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-h3 text-text-primary">This week</h3>
        <Segmented
          value={metric}
          onChange={setMetric}
          options={[
            { value: 'sessions', label: 'Sessions' },
            { value: 'volume', label: 'Volume' },
          ]}
        />
      </div>

      <div className="grid grid-cols-7 gap-2 items-end h-40 mb-3">
        {weekly.days.map((day) => {
          const val = metric === 'sessions' ? (day.hasSession ? 1 : 0) : day.volume || 0;
          const heightPct = val > 0 ? Math.max(8, (val / max) * 100) : 0;
          return (
            <div key={day.iso} className="flex flex-col items-center justify-end h-full gap-1">
              <div className="flex-1 w-full flex items-end justify-center">
                {val > 0 ? (
                  <div
                    className="w-6 rounded-t-sm bg-accent transition-[height] duration-[260ms]"
                    style={{ height: heightPct + '%' }}
                    title={metric === 'volume' ? formatNumber(day.volume) + ' kg' : 'Session completed'}
                  />
                ) : day.planned ? (
                  <div
                    className="w-6 h-2 rounded-sm border border-dashed border-border-strong"
                    aria-hidden="true"
                    title="Planned"
                  />
                ) : (
                  <div className="w-6 h-1 rounded-sm bg-bg-active" aria-hidden="true" />
                )}
              </div>
              <span
                className={
                  'text-caption ' +
                  (day.isToday ? 'text-text-primary font-medium' : 'text-text-muted')
                }
              >
                {day.label}
              </span>
              {day.isToday && (
                <span className="w-1 h-1 rounded-full bg-accent" aria-hidden="true" />
              )}
            </div>
          );
        })}
      </div>

      <div className="border-t border-border-subtle pt-4 grid grid-cols-3 gap-4">
        <div>
          <p className="text-stat-sm text-text-primary tabular-nums">{sessionsLabel}</p>
          <p className="text-caption text-text-muted mt-0.5">Sessions</p>
        </div>
        <div>
          <p className="text-stat-sm text-text-primary tabular-nums">{volumeT}</p>
          <p className="text-caption text-text-muted mt-0.5">Volume</p>
        </div>
        <div>
          <p className="text-stat-sm text-text-primary tabular-nums">{activeLabel}</p>
          <p className="text-caption text-text-muted mt-0.5">Active time</p>
        </div>
      </div>
    </Card>
  );
}
