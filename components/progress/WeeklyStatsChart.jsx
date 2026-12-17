
'use client';

import { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import Card from '@/components/ui/Card';
import Segmented from '@/components/ui/Segmented';
import { toISODate, formatNumber } from '@/lib/utils';

export default function WeeklyStatsChart({ sessions }) {
  const [metric, setMetric] = useState('sessions');

  const data = useMemo(() => {
    // Last 8 weeks (Mon-start weeks)
    const now = new Date();
    const weeks = [];
    for (let w = 7; w >= 0; w--) {
      const end = new Date(now);
      end.setDate(now.getDate() - w * 7);
      const day = end.getDay();
      const mondayOffset = day === 0 ? -6 : 1 - day;
      const monday = new Date(end);
      monday.setDate(end.getDate() + mondayOffset);
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      const weekSessions = sessions.filter((s) => {
        const d = new Date(s.date + 'T00:00:00');
        return d >= monday && d <= sunday;
      });
      const volume = weekSessions.reduce(
        (sum, s) => sum + (Number(s.total_volume) || 0),
        0
      );
      weeks.push({
        label: monday.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
        sessions: weekSessions.length,
        volume,
      });
    }
    return weeks;
  }, [sessions]);

  const hasData = data.some((d) => d.sessions > 0);

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-h3 text-text-primary">Weekly statistics</h3>
        <Segmented
          value={metric}
          onChange={setMetric}
          options={[
            { value: 'sessions', label: 'Sessions' },
            { value: 'volume', label: 'Volume' },
          ]}
        />
      </div>

      {!hasData ? (
        <div className="text-center py-8">
          <p className="text-body-sm text-text-muted">Not enough data yet. Complete a workout to see weekly trends.</p>
        </div>
      ) : (
        <div style={{ height: 240 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
              <CartesianGrid
                vertical={false}
                stroke="var(--chart-grid)"
                strokeDasharray="0"
              />
              <XAxis
                dataKey="label"
                tick={{ fill: 'var(--chart-axis)', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fill: 'var(--chart-axis)', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => (metric === 'volume' ? formatNumber(v) : v)}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--bg-elevated)',
                  border: '1px solid var(--border-strong)',
                  borderRadius: 8,
                  fontSize: 14,
                }}
                labelStyle={{ color: 'var(--text-muted)', fontSize: 12 }}
                itemStyle={{ color: 'var(--text-primary)', fontWeight: 600 }}
                formatter={(v) =>
                  metric === 'volume' ? [formatNumber(v) + ' kg', 'Volume'] : [v, 'Sessions']
                }
              />
              <Bar
                dataKey={metric === 'sessions' ? 'sessions' : 'volume'}
                fill="var(--accent)"
                radius={[4, 4, 0, 0]}
                maxBarSize={28}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
