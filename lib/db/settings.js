
import { getSupabase } from '@/lib/supabase/client';

export async function getUserSettings(deviceId) {
  const { data, error } = await getSupabase()
    .from('user_settings')
    .select('*')
    .eq('device_id', deviceId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function upsertUserSettings(deviceId, patch) {
  const existing = await getUserSettings(deviceId);
  if (existing) {
    const { data, error } = await getSupabase()
      .from('user_settings')
      .update(patch)
      .eq('device_id', deviceId)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const { data, error } = await getSupabase()
    .from('user_settings')
    .insert({ device_id: deviceId, ...patch })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ---------- Export / Import ----------

const EXPORT_TABLES = [
  'exercises',
  'exercise_references',
  'workouts',
  'workout_exercises',
  'workout_sessions',
  'session_sets',
  'food_entries',
  'meal_templates',
  'daily_targets',
  'body_weight_entries',
  'body_measurements',
  'user_settings',
];

export async function exportAll(deviceId) {
  const supabase = getSupabase();
  const result = {
    version: 1,
    exportedAt: new Date().toISOString(),
    deviceId,
    tables: {},
  };

  for (const table of EXPORT_TABLES) {
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .eq('device_id', deviceId);
    if (error) throw error;
    result.tables[table] = data || [];
  }

  return result;
}

export async function importAll(deviceId, payload, mode = 'replace') {
  if (!payload || !payload.tables) throw new Error('Invalid backup file');
  const supabase = getSupabase();

  // Replace: delete all device rows first
  if (mode === 'replace') {
    for (const table of EXPORT_TABLES) {
      if (table === 'user_settings') {
        // keep row but reset fields? Simpler: delete and re-insert
      }
      const { error } = await supabase.from(table).delete().eq('device_id', deviceId);
      if (error) throw error;
    }
  }

  // Insert rows, remapping device_id to current device
  for (const table of EXPORT_TABLES) {
    const rows = payload.tables[table] || [];
    if (rows.length === 0) continue;

    // For merge mode, remap IDs to avoid conflicts
    const idMap = {};
    const remapped = rows.map((row) => {
      const copy = { ...row };
      copy.device_id = deviceId;
      // For "merge", drop primary key so Postgres generates new id
      if (mode === 'merge') {
        // Need to track old→new id for FK remapping — complex. Skip for v1.
        // For simplicity, merge mode just inserts with same id; conflicts → skip
      }
      return copy;
    });

    // Filter out user_settings duplicate on merge
    if (table === 'user_settings' && mode === 'merge') {
      const existing = await getUserSettings(deviceId);
      if (existing) continue;
    }

    const { error } = await supabase.from(table).insert(remapped);
    if (error) {
      // On conflict in merge mode, skip silently
      if (mode === 'merge' && error.code === '23505') continue;
      throw error;
    }
  }
}

export async function resetAllData(deviceId) {
  const supabase = getSupabase();
  // Order matters (FKs): delete children first
  const order = [
    'session_sets',
    'workout_sessions',
    'workout_exercises',
    'workouts',
    'exercise_references',
    'exercises',
    'food_entries',
    'meal_templates',
    'daily_targets',
    'body_weight_entries',
    'body_measurements',
    'user_settings',
  ];
  for (const table of order) {
    const { error } = await supabase.from(table).delete().eq('device_id', deviceId);
    if (error) throw error;
  }
}

export async function resetDemoSeededFlag(deviceId) {
  const supabase = getSupabase();
  const existing = await getUserSettings(deviceId);
  if (existing) {
    const { error } = await supabase
      .from('user_settings')
      .update({ demo_seeded: false })
      .eq('device_id', deviceId);
    if (error) throw error;
  }
}
