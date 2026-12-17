'use client';

import { useMemo, useState } from 'react';
import { CalendarCheck2, Clock, Layers, TrendingUp } from 'lucide-react';
import Segmented from '@/components/ui/Segmented';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import EmptyState from '@/components/ui/EmptyState';
import Skeleton from '@/components/ui/Skeleton';
import Card from '@/components/ui/Card';
import SessionDetailModal from './SessionDetailModal';
import { useSessionHistory } from '@/hooks/useSessionHistory';
import { useToast } from '@/providers/ToastProvider';
import { formatShortDate, formatNumber } from '@/lib/utils';

const RANGES = [
  { value: '7d', label: '7d' },
  { value: '30d', label: '30d' },
  { value: '90d', label: '90d' },
  { value: 'all', label: 'All' },
];

function formatDuration(min) {
  if (!min) return '?';
  if (min >= 60) return Math.floor(min / 60) + 'h ' + (min % 60) + 'm';
  return min + ' min';
}

function withinRange(dateStr, range) {
  if (range === 'all') return true;
  const days = range === '7d' ? 7 : range === '30d' ? 30 : 90;
  const d = new Date(dateStr + 'T00:00:00');
  const cutoff = new Date();
  cutoff.setHours(0, 0, 0, 0);
  cutoff.setDate(cutoff.getDate() - days);
  return d >= cutoff;
}

export default function HistoryTab({ exerciseMap = {}, onRepeatSession }) {
  const { grouped, workoutNames, loading, error, fetchSessionSets, removeSession, reload } = useSessionHistory();
  const { toast } = useToast();

  const [range, setRange] = useState('90d');
  const [workoutFilter, setWorkoutFilter] = useState('');
  const [visibleCount, setVisibleCount] = useState(8);

  const [detailSession, setDetailSession] = useState(null);

  const filteredGrouped = useMemo(() => {
    const out = [];
    for (const group of grouped) {
      const filtered = group.sessions.filter((s) => {
        if (!withinRange(s.date, range)) return false;
        if (workoutFilter && s.workout_name !== workoutFilter) return false;
        return true;
      });
      if (filtered.length > 0) out.push({ ...group, sessions: filtered });
    }
    return out;
  }, [grouped, range, workoutFilter]);

  // Flatten to apply "load more"
  const flat = useMemo(() => {
    const arr = [];
    for (const g of filteredGrouped) {
      arr.push({ type: 'header', label: g.label, key: g.key });
      for (const s of g.sessions) {
        arr.push({ type: 'session', session: s, key: s.id });
      }
    }
    return arr;
  }, [filteredGrouped]);

  const visibleItems = useMemo(() => {
    let sessionCount = 0;
    const out = [];
    for (const item of flat) {
      if (item.type === 'header') {
        out.push(item);
        continue;
      }
      if (sessionCount < visibleCount) {
        out.push(item);
        sessionCount++;
      } else {
        break;
      }
    }
    return out;
  }, [flat, visibleCount]);

  const totalSessions = useMemo(
    () => filteredGrouped.reduce((sum, g) => sum + g.sessions.length, 0),
    [filteredGrouped]
  );

  const handleDelete = async (session) => {
    try {
      await removeSession(session.id);
      toast({ title: 'Workout deleted', variant: 'success' });
      setDetailSession(null);
    } catch (e) {
      toast({ title: 'Could not delete', description: e.message, variant: 'error' });
    }
  };

  const handleRepeat = (session) => {
    setDetailSession(null);
    onRepeatSession && onRepeatSession(session);
  };

  if (loading) {
    return (
      <Card>
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <div className="bg-error-subtle border border-error-border rounded-lg p-5">
        <p className="text-body text-error">Could not load history: {error}</p>
      </div>
    );
  }

  if (grouped.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={CalendarCheck2}
          title="No workouts logged yet"
          description="Complete a session in the Today tab to see your history here."
          primaryAction={
            <Button variant="secondary" onClick={() => onRepeatSession && onRepeatSession(null)}>
              Go to Today
            </Button>
          }
        />
      </Card>
    );
  }

  return (
    <>
      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 mb-5">
        <Segmented value={range} onChange={setRange} options={RANGES} />
        <div className="md:ml-auto w-full md:w-52">
          <Select
            value={workoutFilter}
            onChange={(e) => setWorkoutFilter(e.target.value)}
            options={[{ value: '', label: 'All workouts' }, ...workoutNames.map((n) => ({ value: n, label: n }))]}
            surface="page"
          />
        </div>
      </div>

      {totalSessions === 0 ? (
        <Card>
          <EmptyState
            icon={CalendarCheck2}
            title="No matching sessions"
            description="Try a different date range or workout filter."
            compact
          />
        </Card>
      ) : (
        <>
          <div className="bg-bg-card border border-border rounded-lg overflow-hidden">
            {visibleItems.map((item) => {
              if (item.type === 'header') {
                return (
                  <div
                    key={'h-' + item.key}
                    className="sticky top-0 z-sticky bg-bg-secondary border-b border-border-subtle px-4 py-2"
                  >
                    <p className="text-overline text-text-muted">{item.label}</p>
                  </div>
                );
              }
              const s = item.session;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setDetailSession(s)}
                  className="w-full text-left px-4 py-3 flex items-center gap-4 hover:bg-bg-hover transition-colors duration-[120ms] border-b border-border-subtle last:border-b-0"
                >
                  <div className="w-24 shrink-0 hidden md:block">
                    <p className="text-body text-text-primary tabular-nums">{formatShortDate(s.date)}</p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-body text-text-primary font-medium truncate">
                      {s.workout_name || 'Workout'}
                    </p>
                    <p className="text-caption text-text-muted md:hidden tabular-nums mt-0.5">
                      {formatShortDate(s.date)}
                    </p>
                  </div>
                  <div className="hidden md:flex items-center gap-6 text-body-sm text-text-secondary tabular-nums">
                    <span className="w-16 text-right">{formatDuration(s.duration_minutes)}</span>
                    <span className="w-24 text-right">{formatNumber(s.total_volume || 0)} kg</span>
                  </div>
                  <Badge variant="success">Completed</Badge>
                </button>
              );
            })}
          </div>

          {totalSessions > visibleCount && (
            <div className="flex justify-center mt-4">
              <Button variant="secondary" onClick={() => setVisibleCount((c) => c + 8)}>
                Load more
              </Button>
            </div>
          )}
        </>
      )}

      {detailSession && (
        <SessionDetailModal
          open={!!detailSession}
          onClose={() => setDetailSession(null)}
          session={detailSession}
          exerciseMap={exerciseMap}
          fetchSessionSets={fetchSessionSets}
          onRepeat={handleRepeat}
          onDelete={handleDelete}
        />
      )}
    </>
  );
}
