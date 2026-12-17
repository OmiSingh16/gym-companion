'use client';

import { Check, Trash2 } from 'lucide-react';
import Stepper from '@/components/ui/Stepper';
import IconButton from '@/components/ui/IconButton';
import { cn } from '@/lib/utils';

export default function SetRow({
  setNumber,
  weight,
  reps,
  onWeightChange,
  onRepsChange,
  completed,
  isCurrent,
  previous,
  onToggleComplete,
  onRemove,
  restSeconds,
}) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors duration-[120ms]',
        completed
          ? 'bg-accent-subtle border border-accent-border'
          : isCurrent
          ? 'bg-bg-secondary border border-accent-border'
          : 'bg-bg-secondary border border-transparent'
      )}
    >
      <div className="w-6 shrink-0 text-center">
        <span
          className={cn(
            'text-caption tabular-nums font-medium',
            completed ? 'text-accent' : 'text-text-muted'
          )}
        >
          {setNumber}
        </span>
      </div>

      <div className="w-24 shrink-0">
        {previous ? (
          <span className="text-caption text-text-muted tabular-nums">
            {previous.weight != null ? previous.weight + ' x ' : ''}{previous.reps}
          </span>
        ) : (
          <span className="text-caption text-text-muted">?</span>
        )}
      </div>

      <div className="flex-1 flex items-center gap-2">
        <Stepper
          value={weight}
          onChange={onWeightChange}
          min={0}
          max={999}
          step={2.5}
          size="sm"
          label="Weight"
          unit="kg"
        />
        <Stepper
          value={reps}
          onChange={onRepsChange}
          min={1}
          max={100}
          step={1}
          size="sm"
          label="Reps"
        />
      </div>

      {onRemove && (
        <IconButton
          icon={Trash2}
          label="Remove set"
          size="sm"
          onClick={onRemove}
          className="shrink-0"
        />
      )}

      <button
        type="button"
        onClick={() => onToggleComplete({ weight, reps, restSeconds })}
        aria-label={completed ? 'Unmark set complete' : 'Mark set complete'}
        aria-pressed={completed}
        className={cn(
          'w-7 h-7 rounded-md border flex items-center justify-center shrink-0 transition-all duration-[120ms]',
          completed
            ? 'bg-accent border-accent text-text-on-accent active:scale-95'
            : 'border-border-input bg-bg-card text-transparent hover:border-accent hover:bg-accent-subtle'
        )}
      >
        <Check size={16} strokeWidth={3} aria-hidden="true" />
      </button>
    </div>
  );
}
