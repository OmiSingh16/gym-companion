'use client';

import Link from 'next/link';
import { Moon, ArrowRight, Circle, CheckCircle2, Play } from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';

export default function TodayWorkoutCard({ workout, exercises = [], session = null }) {
  if (!workout) {
    return (
      <Card className="flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <p className="text-overline text-text-muted">TODAY</p>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center text-center py-6">
          <div className="w-12 h-12 rounded-full bg-bg-elevated flex items-center justify-center mb-3">
            <Moon size={20} strokeWidth={1.75} className="text-text-muted" />
          </div>
          <p className="text-body text-text-primary font-medium">Rest day</p>
          <p className="text-body-sm text-text-secondary mt-1">Recovery is part of the plan.</p>
          <Link href="/workouts" className="mt-3 text-body-sm font-medium text-info hover:underline inline-flex items-center gap-1">
            Plan a workout instead
            <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>
      </Card>
    );
  }

  const totalSets = exercises.reduce((sum, e) => sum + (Number(e.sets) || 3), 0);
  const isCompleted = !!session;

  return (
    <Card className="flex flex-col">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0 flex-1">
          <p className="text-overline text-text-muted mb-1">TODAY</p>
          <h2 className="text-h2 text-text-primary truncate">{workout.name}</h2>
        </div>
        {isCompleted ? (
          <Badge variant="success" icon={CheckCircle2}>Completed</Badge>
        ) : (
          <Badge variant="accent">Planned</Badge>
        )}
      </div>

      <p className="text-caption text-text-muted mb-3">
        {exercises.length} exercise{exercises.length !== 1 ? 's' : ''} / {totalSets} sets
      </p>

      {exercises.length > 0 && (
        <ul className="space-y-1 mb-4">
          {exercises.slice(0, 5).map((ex) => (
            <li key={ex.id} className="flex items-center gap-3 py-1.5">
              {isCompleted ? (
                <CheckCircle2 size={16} strokeWidth={1.75} className="text-success shrink-0" aria-hidden="true" />
              ) : (
                <Circle size={16} strokeWidth={1.75} className="text-text-muted shrink-0" aria-hidden="true" />
              )}
              <span className="text-body text-text-primary truncate flex-1">
                {ex.exercise_name || ex.name || 'Exercise'}
              </span>
              <span className="text-body-sm text-text-secondary tabular-nums shrink-0">
                {(ex.sets || 3)} x {ex.reps || '10'}
                {ex.weight_kg ? ' / ' + ex.weight_kg + ' kg' : ''}
              </span>
            </li>
          ))}
          {exercises.length > 5 && (
            <li className="text-caption text-text-muted pl-7">+{exercises.length - 5} more</li>
          )}
        </ul>
      )}

      <div className="mt-auto pt-3 border-t border-border-subtle">
        <Link
          href="/workouts"
          className={
            isCompleted
              ? 'inline-flex items-center justify-center gap-2 h-9 px-3 rounded-md bg-bg-elevated text-text-primary font-medium text-body-sm border border-border hover:bg-bg-hover transition-colors duration-[120ms]'
              : 'inline-flex items-center justify-center gap-2 h-10 px-4 rounded-md bg-accent text-text-on-accent font-semibold text-body border border-transparent hover:bg-accent-hover transition-colors duration-[120ms]'
          }
        >
          {isCompleted ? (
            <>View in history<ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" /></>
          ) : (
            <><Play size={16} strokeWidth={1.75} aria-hidden="true" />Start workout</>
          )}
        </Link>
      </div>
    </Card>
  );
}
