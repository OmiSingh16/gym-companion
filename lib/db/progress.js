
import { getSupabase } from '@/lib/supabase/client';

export async function listBodyWeight(deviceId) {
  const { data, error } = await getSupabase()
    .from('body_weight_entries')
    .select('*')
    .eq('device_id', deviceId)
    .order('date', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function createBodyWeight(deviceId, input) {
  const payload = {
    device_id: deviceId,
    date: input.date,
    weight_kg: Number(input.weight_kg),
    note: input.note ? input.note.trim() : null,
  };
  const { data, error } = await getSupabase()
    .from('body_weight_entries')
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateBodyWeight(id, patch) {
  const allowed = ['date', 'weight_kg', 'note'];
  const payload = {};
  for (const k of allowed) if (k in patch) payload[k] = patch[k];
  const { data, error } = await getSupabase()
    .from('body_weight_entries')
    .update(payload)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteBodyWeight(id) {
  const { error } = await getSupabase()
    .from('body_weight_entries')
    .delete()
    .eq('id', id);
  if (error) throw error;
}

export async function listMeasurements(deviceId) {
  const { data, error } = await getSupabase()
    .from('body_measurements')
    .select('*')
    .eq('device_id', deviceId)
    .order('date', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function upsertMeasurement(deviceId, input) {
  const payload = {
    device_id: deviceId,
    date: input.date,
    chest_cm: input.chest_cm != null ? Number(input.chest_cm) : null,
    waist_cm: input.waist_cm != null ? Number(input.waist_cm) : null,
    hips_cm: input.hips_cm != null ? Number(input.hips_cm) : null,
    arms_cm: input.arms_cm != null ? Number(input.arms_cm) : null,
    thighs_cm: input.thighs_cm != null ? Number(input.thighs_cm) : null,
  };
  const { data, error } = await getSupabase()
    .from('body_measurements')
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function listCompletedSessions(deviceId) {
  const { data, error } = await getSupabase()
    .from('workout_sessions')
    .select('*')
    .eq('device_id', deviceId)
    .eq('status', 'completed')
    .order('date', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function listAllSets(deviceId) {
  const { data, error } = await getSupabase()
    .from('session_sets')
    .select('*')
    .eq('device_id', deviceId)
    .eq('completed', true);
  if (error) throw error;
  return data || [];
}

export async function listAllSessionsForDevice(deviceId) {
  const { data, error } = await getSupabase()
    .from('workout_sessions')
    .select('*')
    .eq('device_id', deviceId)
    .eq('status', 'completed')
    .order('date', { ascending: false });
  if (error) throw error;
  return data || [];
}

// Fetch all sets joined with session date (for exercise performance charts)
export async function listSetsWithDates(deviceId) {
  const supabase = getSupabase();
  const { data: sessions, error: sesErr } = await supabase
    .from('workout_sessions')
    .select('id, date')
    .eq('device_id', deviceId)
    .eq('status', 'completed');
  if (sesErr) throw sesErr;
  const sessionDateMap = {};
  for (const s of sessions || []) sessionDateMap[s.id] = s.date;

  const { data: sets, error: setErr } = await supabase
    .from('session_sets')
    .select('*')
    .eq('device_id', deviceId)
    .eq('completed', true);
  if (setErr) throw setErr;

  return (sets || []).map((s) => ({
    ...s,
    date: sessionDateMap[s.session_id] || null,
  }));
}

export async function getUserSettings(deviceId) {
  const { data, error } = await getSupabase()
    .from('user_settings')
    .select('*')
    .eq('device_id', deviceId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function updateUserSettings(deviceId, patch) {
  const existing = await getUserSettings(deviceId);
  if (!existing) {
    const { data, error } = await getSupabase()
      .from('user_settings')
      .insert({ device_id: deviceId, ...patch })
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const { data, error } = await getSupabase()
    .from('user_settings')
    .update(patch)
    .eq('device_id', deviceId)
    .select()
    .single();
  if (error) throw error;
  return data;
}
