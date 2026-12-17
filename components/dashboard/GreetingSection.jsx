'use client';

import Link from 'next/link';
import { Flame, Play } from 'lucide-react';
import Badge from '@/components/ui/Badge';

export default function GreetingSection({ name, greeting, todayLabel, streak, hasTodayWorkout }) {
  const displayName = name && name.trim() ? name.trim() : 'there';

  return (
    <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-h1 text-text-primary">{greeting}, {displayName}.</h1>
          {streak > 0 && (
            <Badge icon={Flame} variant="warning">
              {streak}-day streak
            </Badge>
          )}
        </div>
        <p className="text-body text-text-secondary mt-1">{todayLabel}</p>
      </div>
      <div className="md:shrink-0">
        {hasTodayWorkout ? (
          <Link
            href="/workouts"
            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-md bg-accent text-text-on-accent font-semibold text-body border border-transparent hover:bg-accent-hover transition-colors duration-[120ms]"
          >
            <Play size={18} strokeWidth={1.75} aria-hidden="true" />
            Start workout
          </Link>
        ) : (
          <Link
            href="/workouts"
            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-md bg-bg-elevated text-text-primary font-semibold text-body border border-border hover:bg-bg-hover hover:border-border-strong transition-colors duration-[120ms]"
          >
            View plan
          </Link>
        )}
      </div>
    </header>
  );
}
