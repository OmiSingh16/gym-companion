'use client';

import { useState } from 'react';
import { Droplet, Sliders } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { formatNumber } from '@/lib/utils';

export default function NutritionSummary({ totals, targets, onEditTargets }) {
  const remaining = Math.max(0, targets.calories - totals.calories);
  const over = totals.calories > targets.calories;

  const macros = [
    { label: 'Protein', value: totals.protein, target: targets.protein_g, color: 'var(--macro-protein)' },
    { label: 'Carbs', value: totals.carbs, target: targets.carbs_g, color: 'var(--macro-carbs)' },
    { label: 'Fat', value: totals.fat, target: targets.fat_g, color: 'var(--macro-fat)' },
  ];

  const ringSize = 96;
  const stroke = 8;
  const radius = (ringSize - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = targets.calories > 0 ? Math.min(1, totals.calories / targets.calories) : 0;
  const dashoffset = circumference * (1 - pct);

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-h3 text-text-primary">Nutrition</h3>
        <Button variant="ghost" size="sm" icon={Sliders} onClick={onEditTargets}>
          Targets
        </Button>
      </div>

      {/* Calorie hero */}
      <div className="flex items-center gap-5 mb-4">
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
              stroke={over ? 'var(--warning)' : 'var(--accent)'}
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

        <div className="flex-1 min-w-0">
          <p className="text-stat-lg text-text-primary tabular-nums leading-none">
            {formatNumber(totals.calories)}
          </p>
          <p className="text-caption text-text-muted mt-1">
            / {formatNumber(targets.calories)} kcal
          </p>
          {over && (
            <p className="text-caption text-warning mt-2">
              {formatNumber(totals.calories - targets.calories)} kcal over target
            </p>
          )}
        </div>
      </div>

      {/* Macro stat rows */}
      <div className="space-y-3 pt-4 border-t border-border-subtle">
        {macros.map((m) => {
          const pctM = m.target > 0 ? Math.min(100, (m.value / m.target) * 100) : 0;
          const overM = m.value > m.target;
          return (
            <div key={m.label}>
              <div className="flex justify-between text-body-sm mb-1">
                <span className="text-text-secondary">{m.label}</span>
                <span className="text-text-primary tabular-nums">
                  {Math.round(m.value)} / {Math.round(m.target)} g
                </span>
              </div>
              <div className="w-full h-1 rounded-full bg-bg-active overflow-hidden">
                <div
                  className="h-full rounded-full transition-[width] duration-[260ms]"
                  style={{
                    width: pctM + '%',
                    backgroundColor: overM ? 'var(--warning)' : m.color,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
