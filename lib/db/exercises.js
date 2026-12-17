import { getSupabase } from '@/lib/supabase/client';

function table() {
  return getSupabase().from('exercises');
}

// ---------- LIST ----------
export async function listExercises(deviceId) {
  const { data, error } = await table()
    .select('*')
    .eq('device_id', deviceId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

// ---------- GET ONE ----------
export async function getExercise(id) {
  const { data, error } = await table().select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}

// ---------- CREATE ----------
export async function createExercise(deviceId, input) {
  const payload = {
    device_id: deviceId,
    name: input.name.trim(),
    muscle_group: input.muscle_group,
    secondary_muscles: input.secondary_muscles || [],
    equipment: input.equipment || null,
    difficulty: input.difficulty || null,
    steps: input.steps || [],
    cues: input.cues || [],
    mistakes: input.mistakes || [],
    thumbnail_url: input.thumbnail_url || null,
    is_favorite: !!input.is_favorite,
  };
  const { data, error } = await table().insert(payload).select().single();
  if (error) throw error;
  return data;
}

// ---------- UPDATE ----------
export async function updateExercise(id, patch) {
  const allowed = [
    'name', 'muscle_group', 'secondary_muscles', 'equipment', 'difficulty',
    'steps', 'cues', 'mistakes', 'thumbnail_url', 'is_favorite',
  ];
  const payload = {};
  for (const k of allowed) {
    if (k in patch) payload[k] = patch[k];
  }
  const { data, error } = await table().update(payload).eq('id', id).select().single();
  if (error) throw error;
  return data;
}

// ---------- DELETE ----------
export async function deleteExercise(id) {
  const { error } = await table().delete().eq('id', id);
  if (error) throw error;
}

// ---------- FAVORITE TOGGLE ----------
export async function toggleFavorite(id, next) {
  const { data, error } = await table()
    .update({ is_favorite: next })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}