'use client';

import { useState } from 'react';
import { ChevronDown, ChevronRight, Plus, MoreHorizontal } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import IconButton from '@/components/ui/IconButton';
import FloatingMenu from '@/components/ui/FloatingMenu';
import SetRow from './SetRow';
import { MUSCLE_GROUPS } from '@/lib/constants';

export default function ExerciseBlock({
  exerciseId,
  exercise,
  workoutRow,
  sets,
  previousSets,
  expanded,
  onToggleExpand,
  isCurrentBlock,
  getSetRecord,
  onToggleSetComplete,
  onAddSet,
  onRemoveSet,
  onSkip,
  skipped,
  onExerciseClick,
}) {
  const plannedSets = Number(workoutRow.sets) || 3;
  const completedCount = sets.filter((s) => s.completed).length;
  const group = MUSCLE_GROUPS.find((g) => g.id === exercise?.muscle_group);

  const [localSets, setLocalSets] = useState(() => {
    const arr = [];
    for (let i = 1; i <= plannedSets; i++) {
      const record = getSetRecord(exerciseId, i);
      arr.push({
        setNumber: i,
        weight: record?.weight_kg != null ? Number(record.weight_kg) : (workoutRow.weight_kg || 0),
        reps: record?.reps != null ? Number(record.reps) : parseInt(workoutRow.reps, 10) || 10,
      });
    }
    return arr;
  });

  const updateLocal = (idx, key, val) => {
    setLocalSets((prev) => prev.map((s, i) => (i === idx ? { ...s, [key]: val } : s)));
  };

  const handleAddSet = () => {
    const last = localSets[localSets.length - 1];
    setLocalSets((prev) => [
      ...prev,
      {
        setNumber: prev.length + 1,
        weight: last?.weight || workoutRow.weight_kg || 0,
        reps: last?.reps || parseInt(workoutRow.reps, 10) || 10,
      },
    ]);
    onAddSet && onAddSet();
  };

  const handleRemoveLast = (idx) => {
    setLocalSets((prev) => prev.filter((_, i) => i !== idx).map((s, i) => ({ ...s, setNumber: i + 1 })));
    onRemoveSet && onRemoveSet(idx);
  };

  const lastCompletedSetNumber = localSets.reduce((max, s) => {
    const record = getSetRecord(exerciseId, s.setNumber);
    return record?.completed ? Math.max(max, s.setNumber) : max;
  }, 0);
  const currentSetNumber = lastCompletedSetNumber + 1;

  return (
    <div
      className={
        'bg-bg-card border rounded-lg transition-colors duration-[120ms] ' +
        (skipped ? 'opacity-60 border-border' : 'border-border')
      }
    >
      <div className="flex items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={onToggleExpand}
          className="flex items-center gap-2 flex-1 min-w-0 text-left"
        >
          {expanded ? (
            <ChevronDown size={16} strokeWidth={1.75} className="text-text-muted shrink-0" aria-hidden="true" />
          ) : (
            <ChevronRight size={16} strokeWidth={1.75} className="text-text-muted shrink-0" aria-hidden="true" />
          )}
          {group && (
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: 'var(' + group.token + ')' }}
              aria-hidden="true"
            />
          )}
          <span className="text-body text-text-primary font-medium truncate">
            {exercise?.name || 'Exercise'}
          </span>
          {skipped && <Badge variant="warning">Skipped</Badge>}
        </button>

        <span
          className={
            'text-caption tabular-nums shrink-0 ' +
            (completedCount >= plannedSets ? 'text-success' : 'text-text-muted')
          }
        >
          {completedCount}/{plannedSets} sets
        </span>

        <div className="shrink-0">
          <FloatingMenu
            align="right"
            trigger={
              <IconButton icon={MoreHorizontal} label="Exercise menu" size="sm" />
            }
          >
            {(close) => (
              <>
                <button
                  type="button"
                  onClick={() => {
                    close();
                    onExerciseClick && onExerciseClick(exercise);
                  }}
                  className="w-full text-left px-3 py-1.5 text-body text-text-primary hover:bg-bg-hover"
                >
                  View details
                </button>
                {!skipped && (
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      onSkip && onSkip();
                    }}
                    className="w-full text-left px-3 py-1.5 text-body text-warning hover:bg-warning-subtle"
                  >
                    Skip exercise
                  </button>
                )}
              </>
            )}
          </FloatingMenu>
        </div>
      </div>

      {expanded && !skipped && (
        <div className="px-4 pb-4 space-y-1.5 border-t border-border-subtle pt-3">
          <div className="flex items-center gap-3 px-3 pb-1">
            <div className="w-6 shrink-0 text-center">
              <span className="text-caption text-text-muted">Set</span>
            </div>
            <div className="w-24 shrink-0">
              <span className="text-caption text-text-muted">Prev</span>
            </div>
            <div className="flex-1 flex items-center gap-2">
              <span className="text-caption text-text-muted">Weight / Reps</span>
            </div>
            <div className="w-7 shrink-0">
              <span className="text-caption text-text-muted">Done</span>
            </div>
          </div>

          {localSets.map((s, idx) => {
            const record = getSetRecord(exerciseId, s.setNumber);
            const completed = !!record?.completed;
            const isCurrent = !completed && s.setNumber === currentSetNumber;
            const previous = previousSets?.[s.setNumber - 1];

            return (
              <SetRow
                key={s.setNumber}
                setNumber={s.setNumber}
                weight={s.weight}
                reps={s.reps}
                onWeightChange={(v) => updateLocal(idx, 'weight', v)}
                onRepsChange={(v) => updateLocal(idx, 'reps', v)}
                completed={completed}
                isCurrent={isCurrent}
                previous={previous}
                restSeconds={workoutRow.rest_seconds || 60}
                onToggleComplete={({ weight, reps, restSeconds }) =>
                  onToggleSetComplete(exerciseId, s.setNumber, weight, reps, restSeconds)
                }
                onRemove={!completed ? () => handleRemoveLast(idx) : null}
              />
            );
          })}

          <button
            type="button"
            onClick={handleAddSet}
            className="w-full h-9 rounded-md border border-dashed border-border-strong text-body-sm text-text-muted hover:border-accent-border hover:text-accent transition-colors duration-[120ms] inline-flex items-center justify-center gap-1"
          >
            <Plus size={14} strokeWidth={1.75} aria-hidden="true" />
            Add set
          </button>
        </div>
      )}

      {expanded && skipped && (
        <div className="px-4 pb-4 pt-3 border-t border-border-subtle">
          <p className="text-body-sm text-text-muted">
            This exercise was skipped. Unskip from the menu to log sets.
          </p>
        </div>
      )}
    </div>
  );
}
