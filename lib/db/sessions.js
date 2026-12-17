
import { getSupabase } from '@/lib/supabase/client';

function sessionsTable() {
  return getSupabase().from('workout_sessions');
}

function setsTable() {
  return getSupabase().from('session_sets');
}

export async function listSessions(deviceId) {
  const { data, error } = await sessionsTable()
    .select('*')
    .eq('device_id', deviceId)
    .order('date', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function getTodaySession(deviceId, today) {
  const { data, error } = await sessionsTable()
    .select('*')
    .eq('device_id', deviceId)
    .eq('date', today)
    .eq('status', 'in_progress')
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function createSession(deviceId, input) {
  const payload = {
    device_id: deviceId,
    workout_id: input.workout_id || null,
    workout_name: input.workout_name || null,
    date: input.date,
    duration_minutes: 0,
    total_volume: 0,
    notes: input.notes || null,
    status: 'in_progress',
  };
  const { data, error } = await sessionsTable().insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function updateSession(id, patch) {
  const allowed = ['duration_minutes', 'total_volume', 'notes', 'status'];
  const payload = {};
  for (const k of allowed) {
    if (k in patch) payload[k] = patch[k];
  }
  const { data, error } = await sessionsTable().update(payload).eq('id', id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteSession(id) {
  const { error } = await sessionsTable().delete().eq('id', id);
  if (error) throw error;
}

export async function listSessionSets(sessionId) {
  const { data, error } = await setsTable()
    .select('*')
    .eq('session_id', sessionId)
    .order('set_number', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function listRecentSetsForExercise(deviceId, exerciseId, limit = 5) {
  const { data, error } = await setsTable()
    .select('*, workout_sessions!inner(date, status)')
    .eq('device_id', deviceId)
    .eq('exercise_id', exerciseId)
    .eq('completed', true)
    .order('id', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data || [];
}

export async function createSessionSet(deviceId, input) {
  const payload = {
    device_id: deviceId,
    session_id: input.session_id,
    exercise_id: input.exercise_id,
    set_number: input.set_number,
    reps: input.reps,
    weight_kg: input.weight_kg,
    completed: true,
  };
  const { data, error } = await setsTable().insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function updateSessionSet(id, patch) {
  const allowed = ['reps', 'weight_kg', 'completed'];
  const payload = {};
  for (const k of allowed) {
    if (k in patch) payload[k] = patch[k];
  }
  const { data, error } = await setsTable().update(payload).eq('id', id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteSessionSet(id) {
  const { error } = await setsTable().delete().eq('id', id);
  if (error) throw error;
}
