
import { getSupabase } from '@/lib/supabase/client';

function workoutsTable() {
  return getSupabase().from('workouts');
}

function exercisesTable() {
  return getSupabase().from('workout_exercises');
}

export async function listWorkouts(deviceId) {
  const { data, error } = await workoutsTable()
    .select('*')
    .eq('device_id', deviceId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function listWorkoutExercises(deviceId) {
  const { data, error } = await exercisesTable()
    .select('*')
    .eq('device_id', deviceId)
    .order('order_index', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function createWorkout(deviceId, input) {
  const payload = {
    device_id: deviceId,
    name: input.name.trim(),
    day_of_week: input.day_of_week || null,
    notes: input.notes ? input.notes.trim() : null,
  };
  const { data, error } = await workoutsTable().insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function updateWorkout(id, patch) {
  const allowed = ['name', 'day_of_week', 'notes'];
  const payload = {};
  for (const k of allowed) {
    if (k in patch) payload[k] = patch[k];
  }
  const { data, error } = await workoutsTable().update(payload).eq('id', id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteWorkout(id) {
  const { error } = await workoutsTable().delete().eq('id', id);
  if (error) throw error;
}

// Replace all exercises for a workout (simplest approach - delete + insert)
export async function setWorkoutExercises(deviceId, workoutId, rows) {
  const del = await exercisesTable().delete().eq('workout_id', workoutId);
  if (del.error) throw del.error;

  if (!rows || rows.length === 0) return [];

  const payload = rows.map((r, idx) => ({
    device_id: deviceId,
    workout_id: workoutId,
    exercise_id: r.exercise_id,
    order_index: idx,
    sets: Number(r.sets) || 3,
    reps: String(r.reps || '10'),
    weight_kg: r.weight_kg === '' || r.weight_kg == null ? null : Number(r.weight_kg),
    rest_seconds: Number(r.rest_seconds) || 60,
  }));

  const { data, error } = await exercisesTable().insert(payload).select();
  if (error) throw error;
  return data || [];
}

export async function duplicateWorkout(deviceId, workoutId, targetDay) {
  const { data: src, error: srcErr } = await workoutsTable()
    .select('*')
    .eq('id', workoutId)
    .single();
  if (srcErr) throw srcErr;

  const { data: srcEx, error: srcExErr } = await exercisesTable()
    .select('*')
    .eq('workout_id', workoutId)
    .order('order_index', { ascending: true });
  if (srcExErr) throw srcExErr;

  const created = await createWorkout(deviceId, {
    name: src.name,
    day_of_week: targetDay || null,
    notes: src.notes,
  });

  await setWorkoutExercises(
    deviceId,
    created.id,
    (srcEx || []).map((e) => ({
      exercise_id: e.exercise_id,
      sets: e.sets,
      reps: e.reps,
      weight_kg: e.weight_kg,
      rest_seconds: e.rest_seconds,
    }))
  );

  return created;
}
