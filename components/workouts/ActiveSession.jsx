'use client';

import { useEffect, useMemo, useState } from 'react';
import { Play, Square, Clock } from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import ProgressBar from '@/components/ui/ProgressBar';
import EmptyState from '@/components/ui/EmptyState';
import ExerciseBlock from './ExerciseBlock';
import RestTimer from './RestTimer';
import FinishSummaryModal from './FinishSummaryModal';
import { useActiveSession } from '@/hooks/useActiveSession';
import { useToast } from '@/providers/ToastProvider';

function formatElapsed(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  return h > 0 ? h + ':' + mm + ':' + ss : mm + ':' + ss;
}

export default function ActiveSession({
  todayWorkout,
  exercisesByWorkout,
  exerciseMap,
  onExerciseClick,
  previousSetsByExercise,
}) {
  const { toast } = useToast();
  const {
    session,
    sets,
    elapsedSec,
    restTimer,
    totalSetsPlanned,
    totalSetsCompleted,
    startSession,
    toggleSetComplete,
    getSetRecord,
    startRestTimer,
    skipRestTimer,
    adjustRestTimer,
    finishSession,
  } = useActiveSession({ todayWorkout, exercisesByWorkout, exerciseMap });

  const [expandedExercise, setExpandedExercise] = useState(null);
  const [skipped, setSkipped] = useState({});
  const [finishOpen, setFinishOpen] = useState(false);

  const workoutRows = useMemo(() => {
    if (!todayWorkout) return [];
    return exercisesByWorkout[todayWorkout.id] || [];
  }, [todayWorkout, exercisesByWorkout]);

  // Auto-expand first incomplete exercise
  useEffect(() => {
    if (!session || expandedExercise || workoutRows.length === 0) return;
    for (const row of workoutRows) {
      const planned = Number(row.sets) || 3;
      const completed = sets.filter(
        (s) => s.exercise_id === row.exercise_id && s.completed
      ).length;
      if (completed < planned) {
        setExpandedExercise(row.exercise_id);
        break;
      }
    }
  }, [session, workoutRows, sets, expandedExercise]);

  const totalVolume = useMemo(() => {
    return sets
      .filter((s) => s.completed)
      .reduce((sum, s) => sum + (Number(s.reps) || 0) * (Number(s.weight_kg) || 0), 0);
  }, [sets]);

  const handleStart = async () => {
    try {
      await startSession();
      toast({ title: 'Session started', variant: 'success' });
    } catch (e) {
      toast({ title: 'Could not start', description: e.message, variant: 'error' });
    }
  };

  const handleToggleSet = async (exerciseId, setNumber, weight, reps, restSeconds) => {
    try {
      const wasCompleted = !!getSetRecord(exerciseId, setNumber)?.completed;
      await toggleSetComplete(exerciseId, setNumber, reps, weight);
      if (!wasCompleted) {
        // Start rest timer
        if (restSeconds > 0) startRestTimer(restSeconds);
      }
    } catch (e) {
      toast({ title: 'Could not save set', description: e.message, variant: 'error' });
    }
  };

  const handleFinish = async ({ durationMinutes, totalVolume, notes }) => {
    try {
      await finishSession({ durationMinutes, totalVolume, notes });
      toast({ title: 'Workout saved', variant: 'success' });
    } catch (e) {
      toast({ title: 'Could not save', description: e.message, variant: 'error' });
    }
  };

  if (!todayWorkout) {
    return (
      <Card>
        <EmptyState
          icon={Clock}
          title="No workout scheduled today"
          description="Add a workout to today in the Plan tab to start a session."
          compact
        />
      </Card>
    );
  }

  // Pre-start state
  if (!session) {
    return (
      <>
        <Card>
          <div className="text-center py-8">
            <p className="text-overline text-text-muted mb-2">TODAY&apos;S WORKOUT</p>
            <h2 className="text-h2 text-text-primary mb-1">{todayWorkout.name}</h2>
            <p className="text-body-sm text-text-secondary mb-6">
              {workoutRows.length} exercises ? {workoutRows.reduce((s, r) => s + (Number(r.sets) || 3), 0)} sets
            </p>
            <Button icon={Play} size="lg" onClick={handleStart}>
              Start workout
            </Button>
          </div>
        </Card>
      </>
    );
  }

  return (
    <>
      {/* Session header */}
      <Card className="mb-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            <p className="text-overline text-text-muted">ACTIVE SESSION</p>
            <h2 className="text-h2 text-text-primary truncate">{todayWorkout.name}</h2>
          </div>

          <div className="flex items-center gap-2 text-text-primary">
            <Clock size={18} strokeWidth={1.75} className="text-text-muted" aria-hidden="true" />
            <span
              className="text-[20px] font-mono tabular-nums"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {formatElapsed(elapsedSec)}
            </span>
          </div>

          {totalSetsCompleted > 0 && (
            <Button
              icon={Square}
              variant="primary"
              onClick={() => setFinishOpen(true)}
            >
              Finish workout
            </Button>
          )}
        </div>

        <div className="mt-4">
          <ProgressBar
            value={totalSetsCompleted}
            max={totalSetsPlanned || 1}
            label="Progress"
            valueLabel={totalSetsCompleted + ' / ' + totalSetsPlanned + ' sets'}
            height={6}
          />
        </div>
      </Card>

      {/* Exercise blocks */}
      <div className="space-y-3">
        {workoutRows.map((row) => {
          const ex = exerciseMap[row.exercise_id];
          const isExpanded = expandedExercise === row.exercise_id;
          const rowsSets = sets.filter((s) => s.exercise_id === row.exercise_id);
          const prevSets = previousSetsByExercise?.[row.exercise_id] || [];

          return (
            <ExerciseBlock
              key={row.id}
              exerciseId={row.exercise_id}
              exercise={ex}
              workoutRow={row}
              sets={rowsSets}
              previousSets={prevSets}
              expanded={isExpanded}
              onToggleExpand={() => setExpandedExercise(isExpanded ? null : row.exercise_id)}
              getSetRecord={getSetRecord}
              onToggleSetComplete={handleToggleSet}
              onAddSet={() => {}}
              onRemoveSet={() => {}}
              onSkip={() => setSkipped((prev) => ({ ...prev, [row.exercise_id]: true }))}
              skipped={!!skipped[row.exercise_id]}
              onExerciseClick={onExerciseClick}
            />
          );
        })}
      </div>

      {/* Rest timer */}
      <RestTimer
        restTimer={restTimer}
        onAdjust={adjustRestTimer}
        onSkip={skipRestTimer}
      />

      {/* Finish summary */}
      <FinishSummaryModal
        open={finishOpen}
        onClose={() => setFinishOpen(false)}
        onSave={handleFinish}
        elapsedSec={elapsedSec}
        totalSetsCompleted={totalSetsCompleted}
        totalVolume={totalVolume}
        workoutName={todayWorkout.name}
      />
    </>
  );
}
