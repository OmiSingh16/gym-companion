'use client';

import Link from 'next/link';
import { CheckCircle2, Activity } from 'lucide-react';
import Card from '@/components/ui/Card';
import { formatShortDate, relativeTime, formatNumber } from '@/lib/utils';

export default function RecentActivityCard({ recent }) {
  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-h3 text-text-primary">Recent activity</h3>
        {recent.length > 0 && (
          <Link href="/progress" className="text-body-sm text-info hover:underline">
            View all
          </Link>
        )}
      </div>

      {recent.length === 0 ? (
        <div className="text-center py-6">
          <Activity size={24} strokeWidth={1.75} className="text-text-muted mx-auto mb-2" />
          <p className="text-body text-text-secondary">
            Your activity will show up here after your first workout.
          </p>
          <Link href="/workouts" className="text-body-sm text-info hover:underline mt-2 inline-block">
            Plan your first workout
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-border-subtle">
          {recent.map((s) => (
            <li key={s.id} className="flex items-center gap-3 py-3">
              <div className="w-8 h-8 rounded-md bg-bg-elevated flex items-center justify-center shrink-0">
                <CheckCircle2 size={16} strokeWidth={1.75} className="text-success" aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-body text-text-primary font-medium truncate">
                  Completed {s.workout_name || 'workout'}
                </p>
                <p className="text-body-sm text-text-muted truncate">
                  {s.duration_minutes ? s.duration_minutes + ' min' : 'Duration not set'}
                  {s.total_volume ? ' ? ' + formatNumber(s.total_volume) + ' kg' : ''}
                </p>
              </div>
              <span className="text-caption text-text-muted shrink-0">
                {s.created_at ? relativeTime(s.created_at) : formatShortDate(s.date)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
