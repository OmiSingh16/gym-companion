'use client';

import { Plus } from 'lucide-react';
import { DAYS, DAYS_SHORT } from '@/lib/constants';
import DayCard from './DayCard';

function getDayDates() {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(now);
  monday.setDate(now.getDate() + mondayOffset);
  return DAYS.map((day, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return {
      day,
      short: DAYS_SHORT[i],
      dateNum: d.getDate(),
      isToday: d.toDateString() === now.toDateString(),
    };
  });
}

export default function WeeklyGrid({
  workoutsByDay,
  exercisesByWorkout,
  exerciseMap,
  onAddForDay,
  onEdit,
  onDelete,
  onExerciseClick,
}) {
  const dayDates = getDayDates();

  return (
    <div className="grid grid-cols-7 gap-3">
      {dayDates.map(({ day, short, dateNum, isToday }) => {
        const dayWorkouts = workoutsByDay[day] || [];
        return (
          <div key={day} className="flex flex-col">
            <div className="mb-2 text-center">
              <p className="text-caption text-text-muted">{short}</p>
              <p
                className={
                  'text-stat-sm tabular-nums mt-0.5 ' +
                  (isToday
                    ? 'inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-accent-subtle text-accent border border-accent-border'
                    : 'text-text-primary')
                }
              >
                {dateNum}
              </p>
            </div>
            <div className="space-y-2 flex-1">
              {dayWorkouts.length > 0 ? (
                dayWorkouts.map((w) => (
                  <DayCard
                    key={w.id}
                    workout={w}
                    exercises={exercisesByWorkout[w.id] || []}
                    exerciseMap={exerciseMap}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onExerciseClick={onExerciseClick}
                  />
                ))
              ) : (
                <button
                  type="button"
                  onClick={() => onAddForDay(day)}
                  className="w-full border border-dashed border-border-strong rounded-lg py-6 text-center hover:border-accent-border hover:bg-accent-subtle/40 transition-colors duration-[120ms] group"
                >
                  <Plus size={16} strokeWidth={1.75} className="text-text-muted mx-auto mb-1 group-hover:text-accent" aria-hidden="true" />
                  <span className="text-caption text-text-muted group-hover:text-text-primary">Rest</span>
                </button>
              )}
              {dayWorkouts.length > 0 && (
                <button
                  type="button"
                  onClick={() => onAddForDay(day)}
                  className="w-full h-8 rounded-md border border-dashed border-border-strong text-caption text-text-muted hover:border-accent-border hover:text-accent transition-colors duration-[120ms] inline-flex items-center justify-center gap-1"
                >
                  <Plus size={12} strokeWidth={1.75} aria-hidden="true" />
                  Add
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
