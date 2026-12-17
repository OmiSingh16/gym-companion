'use client';

import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import Card from '@/components/ui/Card';
import { formatNumber } from '@/lib/utils';

const COLORS = ['var(--macro-protein)', 'var(--macro-carbs)', 'var(--macro-fat)'];

export default function MacroDonut({ totals }) {
  const data = [
    { name: 'Protein', value: totals.protein, color: COLORS[0] },
    { name: 'Carbs', value: totals.carbs, color: COLORS[1] },
    { name: 'Fat', value: totals.fat, color: COLORS[2] },
  ].filter((d) => d.value > 0);

  const totalG = totals.protein + totals.carbs + totals.fat;
  const hasData = data.length > 0;

  return (
    <Card>
      <h3 className="text-h3 text-text-primary mb-4">Macro breakdown</h3>

      {!hasData ? (
        <div className="text-center py-8">
          <p className="text-body-sm text-text-muted">Log meals to see your macro split.</p>
        </div>
      ) : (
        <>
          <div className="relative mx-auto" style={{ width: 140, height: 140 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={64}
                  paddingAngle={2}
                  stroke="none"
                >
                  {data.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-stat-md text-text-primary tabular-nums leading-none">
                {formatNumber(totals.calories)}
              </span>
              <span className="text-caption text-text-muted mt-1">kcal</span>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            {data.map((d) => {
              const pct = totalG > 0 ? Math.round((d.value / totalG) * 100) : 0;
              return (
                <div key={d.name} className="flex items-center gap-2 text-body-sm">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: d.color }}
                    aria-hidden="true"
                  />
                  <span className="text-text-secondary flex-1">{d.name}</span>
                  <span className="text-text-primary tabular-nums">
                    {Math.round(d.value)} g
                  </span>
                  <span className="text-text-muted tabular-nums w-10 text-right">
                    {pct}%
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </Card>
  );
}
