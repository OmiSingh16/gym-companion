'use client';

import { useEffect, useState, useMemo } from 'react';
import { Repeat2, Clock, Layers, TrendingUp, Trash2 } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Skeleton from '@/components/ui/Skeleton';
import { formatNumber, formatShortDate } from '@/lib/utils';

function formatDuration(min) {
  if (!min) return '?';
  if (min >= 60) {
    const h = Math.floor(min / 60);
    const m = min % 60;
    return h + ' h ' + m + ' m';
  }
  return min + ' min';
}

export default function SessionDetailModal({
  open,
  onClose,
  session,
  exerciseMap = {},
  fetchSessionSets,
  onRepeat,
  onDelete,
}) {
  const [sets, setSets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!open || !session) return;
    let cancelled = false;
    setLoading(true);
    fetchSessionSets(session.id)
      .then((rows) => { if (!cancelled) setSets(rows); })
      .catch((e) => console.error('Failed to load sets:', e))
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [open, session, fetchSessionSets]);

  // Group sets by exercise
  const byExercise = useMemo(() => {
    const map = new Map();
    for (const s of sets) {
      if (!map.has(s.exercise_id)) map.set(s.exercise_id, []);
      map.get(s.exercise_id).push(s);
    }
    for (const [id, arr] of map.entries()) {
      arr.sort((a, b) => (a.set_number || 0) - (b.set_number || 0));
    }
    return Array.from(map.entries()).map(([exerciseId, setsArr]) => ({
      exerciseId,
      exercise: exerciseMap[exerciseId],
      sets: setsArr,
    }));
  }, [sets, exerciseMap]);

  if (!session) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={session.workout_name || 'Workout'}
      size="lg"
      footer={
        <div className="flex items-center gap-2 w-full justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete && onDelete(session)}
          >
            <Trash2 size={14} strokeWidth={1.75} aria-hidden="true" />
            Delete
          </Button>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
            <Button icon={Repeat2} onClick={() => onRepeat && onRepeat(session)}>
              Repeat this workout
            </Button>
          </div>
        </div>
      }
    >
      {/* Meta strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <div className="bg-bg-secondary rounded-md p-3">
          <p className="text-caption text-text-muted">Date</p>
          <p className="text-body text-text-primary mt-0.5">{formatShortDate(session.date)}</p>
        </div>
        <div className="bg-bg-secondary rounded-md p-3">
          <p className="text-caption text-text-muted">Duration</p>
          <p className="text-body text-text-primary tabular-nums mt-0.5">
            {formatDuration(session.duration_minutes)}
          </p>
        </div>
        <div className="bg-bg-secondary rounded-md p-3">
          <p className="text-caption text-text-muted">Volume</p>
          <p className="text-body text-text-primary tabular-nums mt-0.5">
            {formatNumber(session.total_volume || 0)} kg
          </p>
        </div>
        <div className="bg-bg-secondary rounded-md p-3">
          <p className="text-caption text-text-muted">Sets</p>
          <p className="text-body text-text-primary tabular-nums mt-0.5">
            {sets.filter((s) => s.completed).length}
          </p>
        </div>
      </div>

      {session.notes && (
        <div className="bg-bg-secondary border border-border-subtle rounded-md p-3 mb-5">
          <p className="text-caption text-text-muted mb-1">Notes</p>
          <p className="text-body text-text-secondary">{session.notes}</p>
        </div>
      )}

      <h4 className="text-h4 text-text-primary mb-3">Exercises</h4>

      {loading ? (
        <div className="space-y-2">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : byExercise.length === 0 ? (
        <p className="text-body text-text-muted py-4">No sets logged.</p>
      ) : (
        <div className="space-y-3">
          {byExercise.map(({ exerciseId, exercise, sets: exSets }) => (
            <div key={exerciseId} className="bg-bg-card border border-border rounded-md p-3">
              <div className="flex items-center justify-between mb-2">
                <p className="text-body text-text-primary font-medium truncate">
                  {exercise?.name || 'Exercise'}
                </p>
                <Badge>{exSets.filter((s) => s.completed).length} sets</Badge>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5">
                {exSets.map((s) => (
                  <div
                    key={s.id}
                    className="bg-bg-secondary rounded-sm px-2 py-1.5 text-caption text-text-secondary tabular-nums"
                  >
                    <span className="text-text-muted">#{s.set_number}</span>{' '}
                    {s.weight_kg != null ? s.weight_kg + ' kg' : '?'} ? {s.reps}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}
