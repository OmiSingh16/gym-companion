
'use client';

import { useMemo, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Dumbbell } from 'lucide-react';
import Card from '@/components/ui/Card';
import Select from '@/components/ui/Select';
import Segmented from '@/components/ui/Segmented';
import EmptyState from '@/components/ui/EmptyState';
import Badge from '@/components/ui/Badge';
import { formatShortDate, formatNumber } from '@/lib/utils';
import { MUSCLE_GROUPS } from '@/lib/constants';

const METRICS = [
  { value: 'heaviest', label: 'Heaviest' },
  { value: 'est1RM', label: 'Est. 1RM' },
  { value: 'volume', label: 'Volume' },
  { value: 'reps', label: 'Reps' },
];

export default function StrengthTab({ exercisePerformance, exercises }) {
  const [selectedExId, setSelectedExId] = useState('');
  const [metric, setMetric] = useState('heaviest');

  // Only exercises with at least 1 performance entry
  const availableExercises = useMemo(() => {
    const ids = Object.keys(exercisePerformance || {});
    return exercises.filter((e) => ids.includes(e.id));
  }, [exercisePerformance, exercises]);

  const selectedExercise = availableExercises.find((e) => e.id === selectedExId);

  const performanceData = useMemo(() => {
    if (!selectedExId) return [];
    return exercisePerformance[selectedExId] || [];
  }, [selectedExId, exercisePerformance]);

  // PRs (personal records) for the selected exercise
  const prs = useMemo(() => {
    if (performanceData.length === 0) return [];
    const heaviest = [...performanceData].sort((a, b) => b.heaviest - a.heaviest).slice(0, 3);
    return heaviest.map((p) => ({
      date: p.date,
      value: p.heaviest,
      type: 'Heaviest',
    }));
  }, [performanceData]);

  const chartData = useMemo(() => {
    return performanceData.map((p) => ({
      date: p.date,
      value: p[metric] || 0,
    }));
  }, [performanceData, metric]);

  // PR marker: for heaviest metric, mark points where new PR achieved
  const prDates = useMemo(() => {
    if (metric !== 'heaviest') return new Set();
    let max = 0;
    const set = new Set();
    for (const p of performanceData) {
      if (p.heaviest > max) {
        max = p.heaviest;
        set.add(p.date);
      }
    }
    return set;
  }, [performanceData, metric]);

  if (availableExercises.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={Dumbbell}
          title="No strength data yet"
          description="Complete a workout with logged sets to see your strength progress."
        />
      </Card>
    );
  }

  return (
    <div className="space-y-4 md:space-y-5">
      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="flex-1 max-w-sm">
          <Select
            label="Exercise"
            value={selectedExId}
            onChange={(e) => setSelectedExId(e.target.value)}
            options={[
              { value: '', label: 'Select an exercise' },
              ...availableExercises.map((e) => ({ value: e.id, label: e.name })),
            ]}
            surface="page"
          />
        </div>
        <div className="md:ml-auto">
          <label className="block text-caption text-text-muted mb-1.5">Metric</label>
          <Segmented value={metric} onChange={setMetric} options={METRICS} />
        </div>
      </div>

      {selectedExId ? (
        <>
          <Card>
            <h3 className="text-h3 text-text-primary mb-4">
              {selectedExercise?.name || 'Performance'}
            </h3>

            {chartData.length < 2 ? (
              <p className="text-body-sm text-text-muted text-center py-8">
                Log this exercise in at least 2 sessions to see the trend.
              </p>
            ) : (
              <div style={{ height: 260 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
                    <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
                    <XAxis
                      dataKey="date"
                      tick={{ fill: 'var(--chart-axis)', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => formatShortDate(new Date(v + 'T00:00:00'))}
                    />
                    <YAxis
                      tick={{ fill: 'var(--chart-axis)', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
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
                      labelFormatter={(v) => formatShortDate(new Date(v + 'T00:00:00'))}
                      formatter={(v) => {
                        const unit =
                          metric === 'reps' ? ' reps'
                          : metric === 'volume' ? ' kg'
                          : ' kg';
                        return [formatNumber(v) + unit];
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="var(--chart-1)"
                      strokeWidth={2}
                      dot={(props) => {
                        const isPR = prDates.has(props.payload.date);
                        if (isPR) {
                          return (
                            <g key={props.payload.date}>
                              <circle
                                cx={props.cx}
                                cy={props.cy}
                                r={0}
                              />
                              <polygon
                                points={
                                  props.cx + ',' + (props.cy - 6) + ' ' +
                                  (props.cx + 6) + ',' + props.cy + ' ' +
                                  props.cx + ',' + (props.cy + 6) + ' ' +
                                  (props.cx - 6) + ',' + props.cy
                                }
                                fill="var(--accent)"
                                stroke="var(--bg-card)"
                                strokeWidth={2}
                              />
                            </g>
                          );
                        }
                        return <g key={props.payload.date} />;
                      }}
                      activeDot={{ r: 6, strokeWidth: 2, stroke: 'var(--bg-card)' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>

          {/* PR list + recent sessions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5">
            <Card>
              <h3 className="text-h3 text-text-primary mb-4">Personal records</h3>
              {prs.length === 0 ? (
                <p className="text-body-sm text-text-muted">No records yet.</p>
              ) : (
                <ul className="space-y-2">
                  {prs.map((pr, i) => (
                    <li key={pr.date} className="flex items-center gap-3">
                      <span className="text-caption text-text-muted tabular-nums w-6">#{i + 1}</span>
                      <div className="flex-1">
                        <p className="text-body text-text-primary font-medium tabular-nums">
                          {pr.value} kg
                        </p>
                        <p className="text-caption text-text-muted">
                          {formatShortDate(new Date(pr.date + 'T00:00:00'))}
                        </p>
                      </div>
                      {i === 0 && <Badge variant="accent">PR</Badge>}
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card>
              <h3 className="text-h3 text-text-primary mb-4">Recent sessions</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-body-sm">
                  <thead>
                    <tr className="text-caption text-text-muted border-b border-border-subtle">
                      <th className="text-left pb-2 font-medium">Date</th>
                      <th className="text-right pb-2 font-medium">Sets</th>
                      <th className="text-right pb-2 font-medium">Best</th>
                      <th className="text-right pb-2 font-medium">Volume</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {performanceData.slice(-6).reverse().map((p) => (
                      <tr key={p.date} className="text-text-secondary">
                        <td className="py-2 tabular-nums">
                          {formatShortDate(new Date(p.date + 'T00:00:00'))}
                        </td>
                        <td className="py-2 text-right tabular-nums">{p.sets}</td>
                        <td className="py-2 text-right tabular-nums">{p.heaviest} kg</td>
                        <td className="py-2 text-right tabular-nums">
                          {formatNumber(p.volume)} kg
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </>
      ) : (
        <Card>
          <p className="text-body text-text-muted text-center py-8">
            Select an exercise above to view its performance.
          </p>
        </Card>
      )}
    </div>
  );
}
