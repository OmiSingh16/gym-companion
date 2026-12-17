'use client';

import { Star, Video } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import IconButton from '@/components/ui/IconButton';
import { MUSCLE_GROUPS } from '@/lib/constants';

export default function ExerciseListItem({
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
      className="flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors duration-[120ms] hover:bg-bg-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring"
    >
      <div className="flex-1 min-w-0">
        <p className="text-body text-text-primary font-medium truncate">{exercise.name}</p>
        <p className="text-body-sm text-text-secondary mt-0.5 truncate">
          {[group?.label, exercise.equipment, exercise.difficulty].filter(Boolean).join(' · ')}
        </p>
      </div>

      <div className="hidden md:flex items-center gap-4 text-caption text-text-muted shrink-0">
        {stepCount > 0 && (
          <span className="inline-flex items-center gap-1">
            {stepCount} steps
          </span>
        )}
        {referenceCount > 0 && (
          <span className="inline-flex items-center gap-1">
            <Video size={14} strokeWidth={1.75} aria-hidden="true" />
            {referenceCount}
          </span>
        )}
      </div>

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
  );
}