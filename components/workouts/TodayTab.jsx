'use client';

import { useEffect, useMemo, useState } from 'react';
import ActiveSession from './ActiveSession';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { CalendarDays } from 'lucide-react';
import { getSupabase } from '@/lib/supabase/client';
import { DAYS } from '@/lib/constants';

export default function TodayTab({
  workoutsByDay,
  exercisesByWorkout,
  exerciseMap,
  onExerciseClick,
  onGoToPlan,
}) {
  const todayName = DAYS[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];
  const todayWorkouts = workoutsByDay[todayName] || [];
  const todayWorkout = todayWorkouts[0] || null;

  const [previousSetsByExercise, setPreviousSetsByExercise] = useState({});

  // Fetch previous completed sets per exercise for this workout
  useEffect(() => {
    if (!todayWorkout) return;
    let cancelled = false;
    const rows = exercisesByWorkout[todayWorkout.id] || [];
    if (rows.length === 0) return;

    (async () => {
      const supabase = getSupabase();
      const exIds = rows.map((r) => r.exercise_id);
      const { data, error } = await supabase
        .from('session_sets')
        .select('exercise_id, set_number, reps, weight_kg, completed')
        .in('exercise_id', exIds)
        .eq('completed', true)
        .order('id', { ascending: false })
        .limit(200);
      if (error) {
        console.error('Previous sets load error:', error);
        return;
      }
      // Group by exercise_id, then by set_number (latest first)
      const byExercise = {};
      for (const s of data || []) {
        if (!byExercise[s.exercise_id]) byExercise[s.exercise_id] = {};
        if (!byExercise[s.exercise_id][s.set_number]) {
          byExercise[s.exercise_id][s.set_number] = s;
        }
      }
      const result = {};
      for (const exId of Object.keys(byExercise)) {
        result[exId] = Object.entries(byExercise[exId])
          .sort((a, b) => Number(a[0]) - Number(b[0]))
          .map(([, v]) => ({ reps: v.reps, weight: v.weight_kg }));
      }
      if (!cancelled) setPreviousSetsByExercise(result);
    })();

    return () => { cancelled = true; };
  }, [todayWorkout, exercisesByWorkout]);

  if (!todayWorkout) {
    return (
      <Card>
        <div className="text-center py-8">
          <div className="w-14 h-14 rounded-full bg-bg-elevated flex items-center justify-center mx-auto mb-4">
            <CalendarDays size={28} strokeWidth={1.75} className="text-text-muted" />
          </div>
          <h3 className="text-h3 text-text-primary">No workout today</h3>
          <p className="text-body text-text-secondary mt-1 max-w-sm mx-auto">
            {todayName} is a rest day in your plan. Add a workout for today to start a session.
          </p>
          <Button variant="secondary" onClick={onGoToPlan} className="mt-4">
            Go to Plan
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <ActiveSession
      todayWorkout={todayWorkout}
      exercisesByWorkout={exercisesByWorkout}
      exerciseMap={exerciseMap}
      onExerciseClick={onExerciseClick}
      previousSetsByExercise={previousSetsByExercise}
    />
  );
}
