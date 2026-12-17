
'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDevice } from '@/providers/DeviceProvider';
import * as db from '@/lib/db/workouts';
import { useExercises } from '@/hooks/useExercises';

export function useWorkouts() {
  const { deviceId, ready } = useDevice();
  const { exercises: exerciseLibrary } = useExercises();

  const [workouts, setWorkouts] = useState([]);
  const [workoutExercises, setWorkoutExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    if (!deviceId) return;
    setError(null);
    try {
      const [w, we] = await Promise.all([
        db.listWorkouts(deviceId),
        db.listWorkoutExercises(deviceId),
      ]);
      setWorkouts(w);
      setWorkoutExercises(we);
    } catch (e) {
      console.error('Workouts load error:', e);
      setError(e.message || 'Failed to load workouts');
    } finally {
      setLoading(false);
    }
  }, [deviceId]);

  useEffect(() => {
    if (ready && deviceId) {
      setLoading(true);
      reload();
    }
  }, [ready, deviceId, reload]);

  // Group exercises by workout_id
  const exercisesByWorkout = useMemo(() => {
    const map = {};
    for (const we of workoutExercises) {
      if (!map[we.workout_id]) map[we.workout_id] = [];
      map[we.workout_id].push(we);
    }
    for (const id of Object.keys(map)) {
      map[id].sort((a, b) => (a.order_index || 0) - (b.order_index || 0));
    }
    return map;
  }, [workoutExercises]);

  // Exercise lookup map
  const exerciseMap = useMemo(() => {
    const m = {};
    for (const ex of exerciseLibrary || []) m[ex.id] = ex;
    return m;
  }, [exerciseLibrary]);

  // Group workouts by day_of_week
  const workoutsByDay = useMemo(() => {
    const map = { Monday: [], Tuesday: [], Wednesday: [], Thursday: [], Friday: [], Saturday: [], Sunday: [] };
    for (const w of workouts) {
      if (w.day_of_week && map[w.day_of_week]) {
        map[w.day_of_week].push(w);
      }
    }
    return map;
  }, [workouts]);

  const create = useCallback(async (input, exerciseRows) => {
    const w = await db.createWorkout(deviceId, input);
    if (exerciseRows && exerciseRows.length > 0) {
      const inserted = await db.setWorkoutExercises(deviceId, w.id, exerciseRows);
      setWorkoutExercises((prev) => [...prev, ...inserted]);
    }
    setWorkouts((prev) => [...prev, w]);
    return w;
  }, [deviceId]);

  const update = useCallback(async (id, patch, exerciseRows) => {
    const w = await db.updateWorkout(id, patch);
    setWorkouts((prev) => prev.map((x) => (x.id === id ? w : x)));

    if (exerciseRows !== undefined) {
      const inserted = await db.setWorkoutExercises(deviceId, id, exerciseRows);
      setWorkoutExercises((prev) => [
        ...prev.filter((we) => we.workout_id !== id),
        ...inserted,
      ]);
    }
    return w;
  }, [deviceId]);

  const remove = useCallback(async (id) => {
    await db.deleteWorkout(id);
    setWorkouts((prev) => prev.filter((w) => w.id !== id));
    setWorkoutExercises((prev) => prev.filter((we) => we.workout_id !== id));
  }, []);

  const duplicate = useCallback(async (id, targetDay) => {
    const w = await db.duplicateWorkout(deviceId, id, targetDay);
    await reload();
    return w;
  }, [deviceId, reload]);

  return {
    workouts,
    workoutExercises,
    exercisesByWorkout,
    exerciseMap,
    workoutsByDay,
    exerciseLibrary: exerciseLibrary || [],
    loading,
    error,
    reload,
    create,
    update,
    remove,
    duplicate,
  };
}
