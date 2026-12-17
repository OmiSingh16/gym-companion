'use client';

import ExerciseCard from './ExerciseCard';
import ExerciseListItem from './ExerciseListItem';

export default function ExerciseGrid({
  exercises,
  view = 'grid',
  onOpen,
  onToggleFavorite,
  referenceCounts = {},
}) {
  if (view === 'list') {
    return (
      <div className="bg-bg-card border border-border rounded-lg divide-y divide-border-subtle overflow-hidden">
        {exercises.map((ex) => (
          <ExerciseListItem
            key={ex.id}
            exercise={ex}
            onOpen={onOpen}
            onToggleFavorite={onToggleFavorite}
            referenceCount={referenceCounts[ex.id] || 0}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {exercises.map((ex) => (
        <ExerciseCard
          key={ex.id}
          exercise={ex}
          onOpen={onOpen}
          onToggleFavorite={onToggleFavorite}
          referenceCount={referenceCounts[ex.id] || 0}
        />
      ))}
    </div>
  );
}