'use client';

import { Star, Video, Link2 } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import IconButton from '@/components/ui/IconButton';
import { MUSCLE_GROUPS } from '@/lib/constants';

const DIFFICULTY_TONE = {
  Beginner: 'success',
  Intermediate: 'warning',
  Advanced: 'error',
};

export default function ExerciseCard({
  exercise,
  onOpen,
  onToggleFavorite,
  referenceCount = 0,
}) {
  const group = MUSCLE_GROUPS.find((g) => g.id === exercise.muscle_group);
  const stepCount = (exercise.steps || []).length;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpen?.(exercise)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen?.(exercise);
        }
      }}
      className="bg-bg-card border border-border rounded-lg p-4 cursor-pointer transition-colors duration-[120ms] hover:bg-bg-elevated hover:border-border-strong focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring flex flex-col"
    >
      {/* Top row */}
      <div className="flex items-start gap-2 mb-3">
        {group && (
          <Badge dotColor={`var(${group.token})`}>{group.label}</Badge>
        )}
        <div className="ml-auto -mr-1 -mt-1">
          <IconButton
            icon={Star}
            label={exercise.is_favorite ? 'Unfavorite' : 'Favorite'}
            size="sm"
            pressed={exercise.is_favorite}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite?.(exercise.id, !exercise.is_favorite);
            }}
          />
        </div>
      </div>

      {/* Title + meta */}
      <h3 className="text-h3 text-text-primary truncate">{exercise.name}</h3>
      <p className="text-body-sm text-text-secondary mt-1 truncate">
        {[exercise.equipment, exercise.difficulty].filter(Boolean).join(' · ') || '—'}
      </p>

      {/* Technique preview */}
      {stepCount > 0 && (
        <p className="text-body-sm text-text-muted mt-2 line-clamp-2">
          {exercise.steps[0]}
        </p>
      )}

      {/* Footer */}
      <div className="mt-auto pt-3 border-t border-border-subtle mt-3 flex items-center gap-2">
        {exercise.difficulty && (
          <Badge variant={DIFFICULTY_TONE[exercise.difficulty] || 'neutral'}>
            {exercise.difficulty}
          </Badge>
        )}
        <div className="ml-auto flex items-center gap-3 text-caption text-text-muted">
          {stepCount > 0 && (
            <span className="inline-flex items-center gap-1">
              <Link2 size={14} strokeWidth={1.75} aria-hidden="true" />
              {stepCount}
            </span>
          )}
          {referenceCount > 0 && (
            <span className="inline-flex items-center gap-1">
              <Video size={14} strokeWidth={1.75} aria-hidden="true" />
              {referenceCount}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}