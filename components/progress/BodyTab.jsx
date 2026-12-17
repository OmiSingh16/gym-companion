
'use client';

import { useState, useMemo } from 'react';
import { Scale, Plus, Pencil, Trash2, MoreHorizontal } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import IconButton from '@/components/ui/IconButton';
import FloatingMenu from '@/components/ui/FloatingMenu';
import EmptyState from '@/components/ui/EmptyState';
import WeightLogModal from './WeightLogModal';
import { formatShortDate, formatNumber } from '@/lib/utils';
import { useToast } from '@/providers/ToastProvider';

function buildChartData(weights, rangeDays) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - rangeDays);
  const filtered = weights
    .filter((w) => new Date(w.date + 'T00:00:00') >= cutoff)
    .map((w) => ({ date: w.date, weight: Number(w.weight_kg) }))
    .sort((a, b) => (a.date > b.date ? 1 : -1));

  // 7-day moving average
  const withMa = filtered.map((pt, i) => {
    const windowStart = i - 6 < 0 ? 0 : i - 6;
    const win = filtered.slice(windowStart, i + 1);
    const avg = win.reduce((s, x) => s + x.weight, 0) / win.length;
    return { ...pt, ma: Math.round(avg * 10) / 10 };
  });
  return withMa;
}

export default function BodyTab({
  weights,
  currentWeight,
  goalWeight,
  addWeight,
  updateWeight,
  deleteWeight,
  restoreWeight,
  addMeasurement,
  setGoalWeight,
}) {
  const { toast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [range, setRange] = useState(90);

  const chartData = useMemo(() => buildChartData(weights, range), [weights, range]);

  const delta = useMemo(() => {
    if (weights.length < 2) return null;
    const latest = Number(weights[0].weight_kg);
    const oldest = Number(weights[weights.length - 1].weight_kg);
    return Math.round((latest - oldest) * 10) / 10;
  }, [weights]);

  const goalProgress = useMemo(() => {
    if (!currentWeight || !goalWeight) return null;
    const initial = weights.length > 0 ? Number(weights[weights.length - 1].weight_kg) : currentWeight;
    const total = Math.abs(initial - goalWeight);
    const remaining = Math.abs(currentWeight - goalWeight);
    if (total === 0) return 100;
    return Math.max(0, Math.min(100, Math.round(((total - remaining) / total) * 100)));
  }, [currentWeight, goalWeight, weights]);

  const openLogModal = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (entry) => {
    setEditing(entry);
    setModalOpen(true);
  };

  const handleSave = async (payload) => {
    if (editing) {
      await updateWeight(editing.id, payload);
      toast({ title: 'Weight updated', variant: 'success' });
    } else {
      await addWeight(payload);
      toast({ title: 'Weight logged', variant: 'success' });
    }
  };

  const handleDelete = async (entry) => {
    const snapshot = { ...entry };
    try {
      await deleteWeight(entry.id);
      toast({
        title: 'Weight removed',
        description: entry.weight_kg + ' kg on ' + entry.date,
        variant: 'info',
        duration: 6000,
        action: {
          label: 'Undo',
          onClick: async () => {
            try {
              await restoreWeight(snapshot);
              toast({ title: 'Restored', variant: 'success' });
            } catch (e) {
              toast({ title: 'Could not restore', description: e.message, variant: 'error' });
            }
          },
        },
      });
    } catch (e) {
      toast({ title: 'Could not delete', description: e.message, variant: 'error' });
    }
  };

  if (weights.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={Scale}
          title="Track your weight"
          description="Log your first weigh-in to see your trend."
          primaryAction={<Button icon={Plus} onClick={openLogModal}>Log weight</Button>}
        />
        <WeightLogModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
          onSaveMeasurements={addMeasurement}
        />
      </Card>
    );
  }

  return (
    <div className="space-y-4 md:space-y-5">
      {/* Top: current weight + goal */}
      <Card>
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <p className="text-caption text-text-muted mb-1">Current weight</p>
            <div className="flex items-baseline gap-2">
              <span className="text-display text-text-primary tabular-nums leading-none">
                {currentWeight != null ? currentWeight.toFixed(1) : '—'}
              </span>
              <span className="text-body text-text-muted">kg</span>
            </div>
            {delta != null && (
              <p
                className={
                  'text-caption mt-2 ' +
                  (delta === 0
                    ? 'text-text-secondary'
                    : Math.abs(delta) < 0.5
                    ? 'text-text-secondary'
                    : delta < 0
                    ? 'text-success'
                    : 'text-warning')
                }
              >
                {delta > 0 ? '+' : ''}
                {delta} kg over range
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Button icon={Plus} onClick={openLogModal}>Log weight</Button>
          </div>
        </div>

        {goalWeight != null && (
          <div className="mt-4 pt-4 border-t border-border-subtle">
            <div className="flex items-baseline justify-between mb-2">
              <p className="text-body-sm text-text-secondary">
                Goal progress · {goalWeight} kg
              </p>
              {goalProgress != null && (
                <p className="text-caption text-text-muted tabular-nums">
                  {goalProgress}% complete
                </p>
              )}
            </div>
            <div className="w-full h-2 rounded-full bg-bg-active overflow-hidden">
              <div
                className="h-full rounded-full bg-accent transition-[width] duration-[260ms]"
                style={{ width: (goalProgress || 0) + '%' }}
              />
            </div>
          </div>
        )}
      </Card>

      {/* Chart */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-h3 text-text-primary">Weight over time</h3>
          <div className="flex items-center gap-1 bg-bg-secondary border border-border rounded-full p-[3px]">
            {[30, 90, 180, 365].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setRange(d)}
                className={
                  'h-[30px] px-3 rounded-full text-body-sm font-medium transition-colors duration-[120ms] ' +
                  (range === d
                    ? 'bg-bg-active text-text-primary'
                    : 'text-text-secondary hover:text-text-primary')
                }
              >
                {d === 365 ? '1y' : d + 'd'}
              </button>
            ))}
          </div>
        </div>

        {chartData.length < 2 ? (
          <p className="text-body-sm text-text-muted text-center py-8">
            Log at least 2 entries to see your trend.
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
                  domain={['dataMin - 1', 'dataMax + 1']}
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
                  formatter={(v) => [v + ' kg']}
                />
                {goalWeight != null && (
                  <ReferenceLine
                    y={goalWeight}
                    stroke="var(--text-muted)"
                    strokeDasharray="4 4"
                    label={{
                      value: 'Goal ' + goalWeight + ' kg',
                      position: 'insideTopRight',
                      fill: 'var(--text-muted)',
                      fontSize: 11,
                    }}
                  />
                )}
                <Line
                  type="monotone"
                  dataKey="ma"
                  stroke="var(--chart-2)"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke="var(--chart-1)"
                  strokeWidth={2}
                  dot={{ r: 0 }}
                  activeDot={{ r: 6, strokeWidth: 2, stroke: 'var(--bg-card)' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      {/* Entries table */}
      <Card padding="none">
        <div className="px-4 md:px-5 py-4 border-b border-border-subtle">
          <h3 className="text-h3 text-text-primary">Weight log</h3>
        </div>
        <ul className="divide-y divide-border-subtle">
          {weights.map((w, i) => {
            const prev = weights[i + 1];
            const change =
              prev != null
                ? Math.round((Number(w.weight_kg) - Number(prev.weight_kg)) * 10) / 10
                : null;
            return (
              <li key={w.id} className="flex items-center gap-3 px-4 md:px-5 py-3">
                <div className="w-24 shrink-0">
                  <p className="text-body text-text-primary tabular-nums">
                    {formatShortDate(w.date)}
                  </p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-body text-text-primary tabular-nums font-medium">
                    {Number(w.weight_kg).toFixed(1)} kg
                  </p>
                  {w.note && (
                    <p className="text-caption text-text-muted truncate">{w.note}</p>
                  )}
                </div>
                {change != null && (
                  <span
                    className={
                      'text-body-sm tabular-nums shrink-0 ' +
                      (change === 0
                        ? 'text-text-muted'
                        : change > 0
                        ? 'text-warning'
                        : 'text-success')
                    }
                  >
                    {change > 0 ? '+' : ''}
                    {change}
                  </span>
                )}
                <div className="shrink-0">
                  <FloatingMenu
                    align="right"
                    trigger={<IconButton icon={MoreHorizontal} label="Entry menu" size="sm" />}
                  >
                    {(close) => (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            close();
                            openEdit(w);
                          }}
                          className="w-full text-left px-3 py-1.5 text-body text-text-primary hover:bg-bg-hover flex items-center gap-2"
                        >
                          <Pencil size={14} strokeWidth={1.75} aria-hidden="true" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            close();
                            handleDelete(w);
                          }}
                          className="w-full text-left px-3 py-1.5 text-body text-error hover:bg-error-subtle flex items-center gap-2"
                        >
                          <Trash2 size={14} strokeWidth={1.75} aria-hidden="true" />
                          Delete
                        </button>
                      </>
                    )}
                  </FloatingMenu>
                </div>
              </li>
            );
          })}
        </ul>
      </Card>

      <WeightLogModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        entry={editing}
        onSaveMeasurements={addMeasurement}
      />
    </div>
  );
}
