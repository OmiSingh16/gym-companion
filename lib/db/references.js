import { getSupabase } from '@/lib/supabase/client';

function table() {
  return getSupabase().from('exercise_references');
}

export async function listReferencesForExercise(exerciseId) {
  const { data, error } = await table()
    .select('*')
    .eq('exercise_id', exerciseId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function listReferencesForDevice(deviceId) {
  const { data, error } = await table()
    .select('id, exercise_id, platform')
    .eq('device_id', deviceId);
  if (error) throw error;
  return data || [];
}

export async function createReference(deviceId, input) {
  const payload = {
    device_id: deviceId,
    exercise_id: input.exercise_id,
    url: input.url.trim(),
    title: input.title ? input.title.trim() : null,
    platform: input.platform || 'other',
    note: input.note ? input.note.trim() : null,
    thumbnail_url: input.thumbnail_url || null,
  };
  const { data, error } = await table().insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function updateReference(id, patch) {
  const allowed = ['url', 'title', 'platform', 'note', 'thumbnail_url'];
  const payload = {};
  for (const k of allowed) {
    if (k in patch) payload[k] = patch[k];
  }
  const { data, error } = await table().update(payload).eq('id', id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteReference(id) {
  const { error } = await table().delete().eq('id', id);
  if (error) throw error;
}
