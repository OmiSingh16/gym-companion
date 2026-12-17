'use client';

import { useState } from 'react';
import { ChevronDown, ChevronRight, Plus, MoreHorizontal, Check, Trash2, Pencil } from 'lucide-react';
import IconButton from '@/components/ui/IconButton';
import Button from '@/components/ui/Button';
import FloatingMenu from '@/components/ui/FloatingMenu';
import { formatNumber } from '@/lib/utils';

export default function MealSection({
  mealName,
  entries,
  onAddFood,
  onEdit,
  onDelete,
  onToggleEaten,
  onDuplicate,
  onMove,
}) {
  const [collapsed, setCollapsed] = useState(false);

  const eatenEntries = entries.filter((e) => e.eaten !== false);
  const kcalTotal = eatenEntries.reduce((sum, e) => sum + (Number(e.calories) || 0), 0);
  const plannedKcal = entries
    .filter((e) => e.eaten === false)
    .reduce((sum, e) => sum + (Number(e.calories) || 0), 0);

  return (
    <div className="bg-bg-card border border-border rounded-lg">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border-subtle">
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center gap-2 flex-1 min-w-0 text-left"
        >
          {collapsed ? (
            <ChevronRight size={16} strokeWidth={1.75} className="text-text-muted shrink-0" />
          ) : (
            <ChevronDown size={16} strokeWidth={1.75} className="text-text-muted shrink-0" />
          )}
          <span className="text-h3 text-text-primary truncate">{mealName}</span>
        </button>

        <span className="text-body text-text-primary tabular-nums shrink-0 font-medium">
          {formatNumber(kcalTotal)}
          <span className="text-caption text-text-muted ml-1">kcal</span>
        </span>

        <Button
          variant="ghost"
          size="sm"
          icon={Plus}
          onClick={() => onAddFood && onAddFood(mealName)}
        >
          Add food
        </Button>
      </div>

      {/* Body */}
      {!collapsed && (
        <div>
          {entries.length === 0 ? (
            <div className="px-4 py-6 text-center">
              <p className="text-body-sm text-text-muted">Nothing logged for {mealName}.</p>
              <button
                type="button"
                onClick={() => onAddFood && onAddFood(mealName)}
                className="mt-2 text-body-sm text-info hover:underline"
              >
                Add food
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-border-subtle">
              {entries.map((entry) => {
                const isEaten = entry.eaten !== false;
                return (
                  <li
                    key={entry.id}
                    className={
                      'flex items-center gap-3 px-4 py-2.5 ' + (isEaten ? '' : 'opacity-70')
                    }
                  >
                    <button
                      type="button"
                      onClick={() => onToggleEaten && onToggleEaten(entry.id, !isEaten)}
                      aria-label={isEaten ? 'Mark as not eaten' : 'Mark as eaten'}
                      className={
                        'w-5 h-5 rounded-xs border flex items-center justify-center shrink-0 transition-colors duration-[120ms] ' +
                        (isEaten
                          ? 'bg-accent border-accent text-text-on-accent'
                          : 'border-border-input bg-bg-secondary text-transparent hover:border-accent')
                      }
                    >
                      <Check size={12} strokeWidth={3} aria-hidden="true" />
                    </button>

                    <div className="flex-1 min-w-0">
                      <p className="text-body text-text-primary font-medium truncate">
                        {entry.food_name}
                      </p>
                      <p className="text-caption text-text-muted truncate">
                        {entry.amount ? entry.amount + ' ' + (entry.unit || '') + ' · ' : ''}
                        P {Math.round(Number(entry.protein_g) || 0)} · C{' '}
                        {Math.round(Number(entry.carbs_g) || 0)} · F{' '}
                        {Math.round(Number(entry.fat_g) || 0)}
                      </p>
                    </div>

                    <div className="text-body-sm text-text-primary tabular-nums shrink-0 text-right">
                      {formatNumber(entry.calories)}
                      <span className="text-caption text-text-muted ml-1">kcal</span>
                    </div>

                    <div className="shrink-0">
                      <FloatingMenu
                        align="right"
                        trigger={
                          <IconButton
                            icon={MoreHorizontal}
                            label="Entry menu"
                            size="sm"
                          />
                        }
                      >
                        {(close) => (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                close();
                                onEdit && onEdit(entry);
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
                                onDuplicate && onDuplicate(entry);
                              }}
                              className="w-full text-left px-3 py-1.5 text-body text-text-primary hover:bg-bg-hover"
                            >
                              Duplicate
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                close();
                                onDelete && onDelete(entry);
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
          )}

          {plannedKcal > 0 && (
            <div className="px-4 py-2 border-t border-border-subtle text-caption text-text-muted">
              +{formatNumber(plannedKcal)} kcal planned
            </div>
          )}
        </div>
      )}
    </div>
  );
}
