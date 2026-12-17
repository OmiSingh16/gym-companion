
'use client';

import { useState, useMemo } from 'react';
import { Plus, CalendarDays } from 'lucide-react';
import Button from '@/components/ui/Button';
import Tabs from '@/components/ui/Tabs';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import EmptyState from '@/components/ui/EmptyState';
import Skeleton from '@/components/ui/Skeleton';
import WeeklyGrid from '@/components/workouts/WeeklyGrid';
import DaySelector from '@/components/workouts/DaySelector';
import WorkoutEditor from '@/components/workouts/WorkoutEditor';
import TodayTab from '@/components/workouts/TodayTab';
import HistoryTab from '@/components/workouts/HistoryTab';
import ExerciseDetails from '@/components/exercises/ExerciseDetails';
import { useWorkouts } from '@/hooks/useWorkouts';
import { useToast } from '@/providers/ToastProvider';
import { DAYS } from '@/lib/constants';

export default function WorkoutsPage() {
  const { workouts, exercisesByWorkout, exerciseMap, workoutsByDay, exerciseLibrary, loading, error, create, update, remove } = useWorkouts();
  const { toast } = useToast();

  const [tab, setTab] = useState('plan');
  const [selectedDay, setSelectedDay] = useState(
    DAYS[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1]
  );

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingWorkout, setEditingWorkout] = useState(null);
  const [defaultDay, setDefaultDay] = useState(null);

  const [confirmDelete, setConfirmDelete] = useState(null);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsExercise, setDetailsExercise] = useState(null);

  const handleExerciseClick = (ex) => {
    if (!ex) return;
    setDetailsExercise(ex);
    setDetailsOpen(true);
  };

  const openAddForDay = (day) => {
    setEditingWorkout(null);
    setDefaultDay(day);
    setEditorOpen(true);
  };

  const openAdd = () => {
    setEditingWorkout(null);
    setDefaultDay(null);
    setEditorOpen(true);
  };

  const openEdit = (workout) => {
    setEditingWorkout(workout);
    setDefaultDay(null);
    setEditorOpen(true);
  };

  const handleSave = async (payload, exerciseRows) => {
    try {
      if (editingWorkout) {
        await update(editingWorkout.id, payload, exerciseRows);
        toast({ title: 'Workout updated', variant: 'success' });
      } else {
        await create(payload, exerciseRows);
        toast({ title: 'Workout created', variant: 'success' });
      }
      setEditingWorkout(null);
    } catch (e) {
      toast({ title: 'Could not save workout', description: e.message, variant: 'error' });
      throw e;
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    try {
      await remove(confirmDelete.id);
      toast({ title: 'Workout deleted', variant: 'success' });
      setConfirmDelete(null);
    } catch (e) {
      toast({ title: 'Could not delete', description: e.message, variant: 'error' });
    }
  };

  const handleRepeatSession = (session) => {
    if (!session) {
      setTab('today');
      return;
    }
    // Find the workout by name (match library workout)
    const match = workouts.find((w) => w.name === session.workout_name);
    if (match) {
      toast({ title: 'Starting repeat', description: 'Session created from ' + match.name, variant: 'info' });
      // For now, switch to Today tab — active session uses today's workout
      setTab('today');
    } else {
      toast({ title: 'Workout not in plan', description: 'Recreate the workout in Plan tab first', variant: 'info' });
    }
  };

  const editorExistingRows = useMemo(() => {
    if (!editingWorkout) return [];
    return exercisesByWorkout[editingWorkout.id] || [];
  }, [editingWorkout, exercisesByWorkout]);

  if (loading) {
    return (
      <div>
        <header className="mb-6">
          <h1 className="text-h1 text-text-primary">Workouts</h1>
        </header>
        <Skeleton className="h-96 w-full rounded-lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <header className="mb-6">
          <h1 className="text-h1 text-text-primary">Workouts</h1>
        </header>
        <div className="bg-error-subtle border border-error-border rounded-lg p-5">
          <p className="text-body text-error">Could not load workouts: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-4">
        <div>
          <h1 className="text-h1 text-text-primary">Workouts</h1>
          <p className="text-body text-text-secondary mt-1">
            Plan your week, run today&apos;s session, and see your history.
          </p>
        </div>
        {tab === 'plan' && (
          <Button icon={Plus} onClick={openAdd}>
            Add workout
          </Button>
        )}
      </header>

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'plan', label: 'Plan' },
          { value: 'today', label: 'Today' },
          { value: 'history', label: 'History' },
        ]}
        className="mb-6"
      />

      {tab === 'plan' && (
        <>
          {workouts.length === 0 ? (
            <div className="bg-bg-card border border-border rounded-lg">
              <EmptyState
                icon={CalendarDays}
                title="Plan your week"
                description="Create workouts from your exercise library and assign them to days."
                primaryAction={<Button icon={Plus} onClick={openAdd}>Create workout</Button>}
              />
            </div>
          ) : (
            <>
              <div className="hidden lg:block">
                <WeeklyGrid
                  workoutsByDay={workoutsByDay}
                  exercisesByWorkout={exercisesByWorkout}
                  exerciseMap={exerciseMap}
                  onAddForDay={openAddForDay}
                  onEdit={openEdit}
                  onDelete={setConfirmDelete}
                  onExerciseClick={handleExerciseClick}
                />
              </div>
              <div className="lg:hidden">
                <DaySelector
                  selectedDay={selectedDay}
                  onSelectDay={setSelectedDay}
                  workoutsByDay={workoutsByDay}
                  exercisesByWorkout={exercisesByWorkout}
                  exerciseMap={exerciseMap}
                  onAddForDay={openAddForDay}
                  onEdit={openEdit}
                  onDelete={setConfirmDelete}
                  onExerciseClick={handleExerciseClick}
                />
              </div>
            </>
          )}
        </>
      )}

      {tab === 'today' && (
        <TodayTab
          workoutsByDay={workoutsByDay}
          exercisesByWorkout={exercisesByWorkout}
          exerciseMap={exerciseMap}
          onExerciseClick={handleExerciseClick}
          onGoToPlan={() => setTab('plan')}
        />
      )}

      {tab === 'history' && (
        <HistoryTab
          exerciseMap={exerciseMap}
          onRepeatSession={handleRepeatSession}
        />
      )}

      <WorkoutEditor
        open={editorOpen}
        onClose={() => {
          setEditorOpen(false);
          setEditingWorkout(null);
          setDefaultDay(null);
        }}
        onSave={handleSave}
        workout={editingWorkout}
        existingRows={editorExistingRows}
        exerciseMap={exerciseMap}
        exerciseLibrary={exerciseLibrary}
        defaultDay={defaultDay}
        onExerciseClick={handleExerciseClick}
      />

      <ConfirmDialog
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleConfirmDelete}
        title={confirmDelete ? 'Delete "' + confirmDelete.name + '"?' : 'Delete workout?'}
        description="This removes the workout and all its exercises. This can't be undone."
        confirmLabel="Delete workout"
      />

      {detailsExercise && (
        <ExerciseDetails
          open={detailsOpen}
          onClose={() => {
            setDetailsOpen(false);
            setDetailsExercise(null);
          }}
          exercise={detailsExercise}
          onEdit={() => {
            toast({ title: 'Edit from Exercises page', description: 'Open /exercises to edit this exercise.', variant: 'info' });
          }}
          onDelete={async () => {}}
        />
      )}
    </div>
  );
}
