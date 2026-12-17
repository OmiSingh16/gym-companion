'use client';

import Link from 'next/link';
import { StatCard } from '@/components/ui/Card';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import WeeklyStatsChart from './WeeklyStatsChart';
import ConsistencyHeatmap from './ConsistencyHeatmap';
import { formatNumber, formatShortDate } from '@/lib/utils';

export default function OverviewTab({ sessions, overviewStats }) {
  const { totalWorkouts, totalVolume, streak, avgPerWeek, thisWeekCount, prevWeekCount } = overviewStats;

  const volumeT =
    totalVolume >= 1000
      ? (totalVolume / 1000).toFixed(1) + ' t'
      : formatNumber(totalVolume) + ' kg';

  const workoutsDelta = prevWeekCount > 0 ? thisWeekCount - prevWeekCount : thisWeekCount;
  const workoutsTone = workoutsDelta > 0 ? 'success' : workoutsDelta < 0 ? 'error' : undefined;

  return (
    <div className="space-y-4 md:space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Workouts"
          value={totalWorkouts}
          delta={thisWeekCount > 0 ? thisWeekCount + ' this week' : null}
          deltaTone={workoutsTone}
        />
        <StatCard label="Total volume" value={volumeT} />
        <StatCard label="Current streak" value={streak} unit={streak === 1 ? 'day' : 'days'} />
        <StatCard label="Avg sessions / week" value={avgPerWeek} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-5">
        <div className="lg:col-span-8">
          <WeeklyStatsChart sessions={sessions} />
        </div>
        <div className="lg:col-span-4">
          <Card>
            <h3 className="text-h3 text-text-primary mb-4">Consistency</h3>
            <ConsistencyHeatmap sessions={sessions} />
          </Card>
        </div>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-h3 text-text-primary">Workout history</h3>
          <Link href="/workouts" className="text-body-sm text-info hover:underline">
            View all
          </Link>
        </div>

        {sessions.length === 0 ? (
          <p className="text-body-sm text-text-muted py-4">No workouts logged yet.</p>
        ) : (
          <ul className="divide-y divide-border-subtle">
            {sessions.slice(0, 8).map((s) => (
              <li key={s.id} className="flex items-center gap-4 py-3">
                <div className="w-24 shrink-0 hidden md:block">
                  <p className="text-body text-text-primary tabular-nums">
                    {formatShortDate(s.date)}
                  </p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-body text-text-primary font-medium truncate">
                    {s.workout_name || 'Workout'}
                  </p>
                </div>
                <span className="hidden md:block text-body-sm text-text-secondary tabular-nums">
                  {s.duration_minutes ? s.duration_minutes + ' min' : '—'}
                </span>
                <span className="hidden md:block text-body-sm text-text-secondary tabular-nums w-24 text-right">
                  {formatNumber(s.total_volume || 0)} kg
                </span>
                <Badge variant="success">Done</Badge>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
