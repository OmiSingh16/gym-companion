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

export default function DaySelector({
  selectedDay,
  onSelectDay,
  workoutsByDay,
  exercisesByWorkout,
  exerciseMap,
  onAddForDay,
  onEdit,
  onDelete,
  onExerciseClick,
}) {
  const dayDates = getDayDates();
  const selectedWorkouts = workoutsByDay[selectedDay] || [];

  return (
    <div>
      <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 [&::-webkit-scrollbar]:hidden">
        {dayDates.map(({ day, short, dateNum, isToday }) => {
          const active = day === selectedDay;
          const count = (workoutsByDay[day] || []).length;
          return (
            <button
              key={day}
              type="button"
              onClick={() => onSelectDay(day)}
              className={
                'shrink-0 w-12 h-16 rounded-lg border flex flex-col items-center justify-center gap-0.5 transition-colors duration-[120ms] ' +
                (active
                  ? 'bg-bg-active border-accent-border text-text-primary'
                  : 'bg-bg-secondary border-border text-text-secondary hover:bg-bg-hover')
              }
            >
              <span className="text-caption">{short}</span>
              <span className="text-stat-sm tabular-nums leading-none">{dateNum}</span>
              {count > 0 && <span className="w-1 h-1 rounded-full bg-accent" />}
            </button>
          );
        })}
      </div>

      <div className="mt-4">
        <h3 className="text-h3 text-text-primary mb-3">{selectedDay}</h3>
        {selectedWorkouts.length > 0 ? (
          <div className="space-y-2">
            {selectedWorkouts.map((w) => (
              <DayCard
                key={w.id}
                workout={w}
                exercises={exercisesByWorkout[w.id] || []}
                exerciseMap={exerciseMap}
                onEdit={onEdit}
                onDelete={onDelete}
                onExerciseClick={onExerciseClick}
                compact={false}
              />
            ))}
            <button
              type="button"
              onClick={() => onAddForDay(selectedDay)}
              className="w-full h-10 rounded-md border border-dashed border-border-strong text-body-sm text-text-muted hover:border-accent-border hover:text-accent transition-colors duration-[120ms] inline-flex items-center justify-center gap-1"
            >
              <Plus size={14} strokeWidth={1.75} aria-hidden="true" />
              Add another workout
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onAddForDay(selectedDay)}
            className="w-full border border-dashed border-border-strong rounded-lg py-8 text-center hover:border-accent-border hover:bg-accent-subtle/40 transition-colors duration-[120ms] group"
          >
            <Plus size={20} strokeWidth={1.75} className="text-text-muted mx-auto mb-2 group-hover:text-accent" aria-hidden="true" />
            <p className="text-body text-text-secondary group-hover:text-text-primary">Rest day</p>
            <p className="text-caption text-text-muted mt-1">Tap to add a workout</p>
          </button>
        )}
      </div>
    </div>
  );
}
