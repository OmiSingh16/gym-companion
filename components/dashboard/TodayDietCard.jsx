'use client';

import Link from 'next/link';
import { Utensils, Clock } from 'lucide-react';
import Card from '@/components/ui/Card';
import { formatNumber } from '@/lib/utils';

function MacroBar({ label, value, target, color }) {
  const pct = target > 0 ? Math.min(100, (value / target) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-caption mb-1">
        <span className="text-text-secondary">{label}</span>
        <span className="text-text-primary tabular-nums">
          {Math.round(value)} / {Math.round(target)} g
        </span>
      </div>
      <div className="w-full h-1 rounded-full bg-bg-active overflow-hidden">
        <div
          className="h-full rounded-full transition-[width] duration-[260ms]"
          style={{ width: pct + '%', backgroundColor: color }}
        />
      </div>
    </div>
  );
}

export default function TodayDietCard({ diet }) {
  const remaining = Math.max(0, diet.targets.calories - diet.calories);
  const hasFood = diet.calories > 0 || diet.protein > 0 || diet.carbs > 0 || diet.fat > 0;

  const ringSize = 96;
  const stroke = 8;
  const radius = (ringSize - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = diet.targets.calories > 0
    ? Math.min(1, diet.calories / diet.targets.calories)
    : 0;
  const dashoffset = circumference * (1 - pct);

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-h3 text-text-primary">Today&apos;s diet</h3>
        <Link href="/diet" className="text-body-sm text-info hover:underline">
          Open
        </Link>
      </div>

      <div className="flex items-center gap-4 mb-4">
        {/* Calorie ring */}
        <div className="relative shrink-0" style={{ width: ringSize, height: ringSize }}>
          <svg width={ringSize} height={ringSize} className="-rotate-90">
            <circle
              cx={ringSize / 2}
              cy={ringSize / 2}
              r={radius}
              fill="none"
              stroke="var(--bg-active)"
              strokeWidth={stroke}
            />
            <circle
              cx={ringSize / 2}
              cy={ringSize / 2}
              r={radius}
              fill="none"
              stroke="var(--accent)"
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashoffset}
              className="transition-[stroke-dashoffset] duration-[260ms]"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-stat-md text-text-primary tabular-nums leading-none">
              {formatNumber(remaining)}
            </span>
            <span className="text-caption text-text-muted mt-1">kcal left</span>
          </div>
        </div>

        {/* Macro bars */}
        <div className="flex-1 min-w-0 space-y-2">
          <MacroBar label="Protein" value={diet.protein} target={diet.targets.protein} color="var(--macro-protein)" />
          <MacroBar label="Carbs" value={diet.carbs} target={diet.targets.carbs} color="var(--macro-carbs)" />
          <MacroBar label="Fat" value={diet.fat} target={diet.targets.fat} color="var(--macro-fat)" />
        </div>
      </div>

      <div className="border-t border-border-subtle pt-3">
        {hasFood ? (
          <div className="flex items-center gap-2 text-body-sm text-text-secondary">
            <Clock size={14} strokeWidth={1.75} className="text-text-muted" aria-hidden="true" />
            <span>{formatNumber(diet.calories)} / {formatNumber(diet.targets.calories)} kcal logged</span>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Utensils size={14} strokeWidth={1.75} className="text-text-muted" aria-hidden="true" />
            <span className="text-body-sm text-text-secondary">No meals logged today.</span>
            <Link href="/diet" className="text-body-sm font-medium text-info hover:underline ml-auto">
              Log a meal
            </Link>
          </div>
        )}
      </div>
    </Card>
  );
}
