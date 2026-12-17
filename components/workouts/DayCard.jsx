'use client';

import { MoreHorizontal, Plus, GripVertical } from 'lucide-react';
import IconButton from '@/components/ui/IconButton';
import FloatingMenu from '@/components/ui/FloatingMenu';
import { MUSCLE_GROUPS } from '@/lib/constants';

export default function DayCard({
  workout,
  exercises = [],
  exerciseMap = {},
  onEdit,
  onDelete,
  onDuplicate,
  onExerciseClick,
  compact = true,
}) {
  const groups = [...new Set(exercises.map((e) => exerciseMap[e.exercise_id]?.muscle_group).filter(Boolean))];
  const groupLabels = groups.slice(0, 3).map((g) => MUSCLE_GROUPS.find((x) => x.id === g));

  const estMinutes = exercises.length * 8;
  const visibleExercises = compact ? exercises.slice(0, 4) : exercises;
  const hiddenCount = compact ? Math.max(0, exercises.length - 4) : 0;

  return (
    <div className="bg-bg-card border border-border rounded-lg p-3 relative">
      <div className="flex items-start gap-1 mb-2">
        <div className="flex items-center gap-1 shrink-0 text-text-muted">
          <GripVertical size={14} strokeWidth={1.75} aria-hidden="true" />
        </div>
        <h4 className="text-body text-text-primary font-semibold flex-1 truncate">
          {workout.name}
        </h4>
        <div className="shrink-0 -mr-1 -mt-1">
          <FloatingMenu
            align="right"
            trigger={
              <IconButton icon={MoreHorizontal} label="Workout menu" size="sm" />
            }
          >
            {(close) => (
              <>
                <button
                  type="button"
                  onClick={() => {
                    close();
                    onEdit && onEdit(workout);
                  }}
                  className="w-full text-left px-3 py-1.5 text-body text-text-primary hover:bg-bg-hover"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    close();
                    onDelete && onDelete(workout);
                  }}
                  className="w-full text-left px-3 py-1.5 text-body text-error hover:bg-error-subtle"
                >
                  Delete
                </button>
              </>
            )}
          </FloatingMenu>
        </div>
      </div>

      {groupLabels.length > 0 && (
        <div className="flex items-center gap-1 mb-2">
          {groupLabels.map((g) => (
            <span
              key={g.id}
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: 'var(' + g.token + ')' }}
              title={g.label}
            />
          ))}
        </div>
      )}

      <p className="text-caption text-text-muted mb-2">
        {exercises.length} exercise{exercises.length !== 1 ? 's' : ''} / ~{estMinutes} min
      </p>

      <ul className="space-y-0.5">
        {visibleExercises.map((we) => {
          const ex = exerciseMap[we.exercise_id];
          const name = ex?.name || 'Exercise';
          return (
            <li key={we.id}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onExerciseClick && onExerciseClick(ex);
                }}
                disabled={!ex || !onExerciseClick}
                className="w-full text-left text-body-sm text-text-secondary hover:text-text-primary hover:bg-bg-hover rounded-sm px-1 -mx-1 py-0.5 truncate transition-colors duration-[120ms] disabled:cursor-default disabled:hover:bg-transparent disabled:hover:text-text-secondary"
              >
                {name}
              </button>
            </li>
          );
        })}
        {hiddenCount > 0 && (
          <li className="text-caption text-text-muted pl-1">+{hiddenCount} more</li>
        )}
      </ul>
    </div>
  );
}
