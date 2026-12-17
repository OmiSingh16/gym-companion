import { getSupabase } from '@/lib/supabase/client';

function foodTable() {
  return getSupabase().from('food_entries');
}

function targetsTable() {
  return getSupabase().from('daily_targets');
}

function templatesTable() {
  return getSupabase().from('meal_templates');
}

export async function listFoodEntries(deviceId, dateISO) {
  const { data, error } = await foodTable()
    .select('*')
    .eq('device_id', deviceId)
    .eq('date', dateISO)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function createFoodEntry(deviceId, input) {
  const payload = {
    device_id: deviceId,
    date: input.date,
    meal_name: input.meal_name,
    meal_time: input.meal_time || null,
    food_name: input.food_name.trim(),
    amount: input.amount === '' || input.amount == null ? null : Number(input.amount),
    unit: input.unit || null,
    calories: Number(input.calories) || 0,
    protein_g: Number(input.protein_g) || 0,
    carbs_g: Number(input.carbs_g) || 0,
    fat_g: Number(input.fat_g) || 0,
    eaten: input.eaten !== false,
  };
  const { data, error } = await foodTable().insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function updateFoodEntry(id, patch) {
  const allowed = [
    'meal_name', 'meal_time', 'food_name', 'amount', 'unit',
    'calories', 'protein_g', 'carbs_g', 'fat_g', 'eaten',
  ];
  const payload = {};
  for (const k of allowed) {
    if (k in patch) payload[k] = patch[k];
  }
  const { data, error } = await foodTable().update(payload).eq('id', id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteFoodEntry(id) {
  const { error } = await foodTable().delete().eq('id', id);
  if (error) throw error;
}

export async function getDailyTargets(deviceId) {
  const { data, error } = await targetsTable()
    .select('*')
    .eq('device_id', deviceId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function upsertDailyTargets(deviceId, input) {
  const existing = await getDailyTargets(deviceId);
  const payload = {
    device_id: deviceId,
    calories: Number(input.calories) || 2200,
    protein_g: Number(input.protein_g) || 150,
    carbs_g: Number(input.carbs_g) || 250,
    fat_g: Number(input.fat_g) || 70,
    water_ml: Number(input.water_ml) || 3000,
  };
  if (existing) {
    const { data, error } = await targetsTable()
      .update(payload)
      .eq('device_id', deviceId)
      .select()
      .single();
    if (error) throw error;
    return data;
  } else {
    const { data, error } = await targetsTable().insert(payload).select().single();
    if (error) throw error;
    return data;
  }
}

export async function copyDayEntries(deviceId, fromDate, toDate) {
  const source = await listFoodEntries(deviceId, fromDate);
  if (source.length === 0) return [];
  const payload = source.map((f) => ({
    device_id: deviceId,
    date: toDate,
    meal_name: f.meal_name,
    meal_time: f.meal_time,
    food_name: f.food_name,
    amount: f.amount,
    unit: f.unit,
    calories: f.calories,
    protein_g: f.protein_g,
    carbs_g: f.carbs_g,
    fat_g: f.fat_g,
    eaten: f.eaten,
  }));
  const { data, error } = await foodTable().insert(payload).select();
  if (error) throw error;
  return data || [];
}

// ---------- Meal templates ----------

export async function listTemplates(deviceId) {
  const { data, error } = await templatesTable()
    .select('*')
    .eq('device_id', deviceId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function createTemplate(deviceId, input) {
  const payload = {
    device_id: deviceId,
    name: input.name.trim(),
    items: input.items || [],
  };
  const { data, error } = await templatesTable().insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function deleteTemplate(id) {
  const { error } = await templatesTable().delete().eq('id', id);
  if (error) throw error;
}

// Apply a template's items to a date (append)
export async function applyTemplate(deviceId, templateId, dateISO, mealFilter) {
  const { data: tpl, error: tplErr } = await templatesTable()
    .select('*')
    .eq('id', templateId)
    .single();
  if (tplErr) throw tplErr;

  const items = tpl.items || [];
  const filtered = mealFilter
    ? items.filter((it) => it.meal_name === mealFilter)
    : items;

  if (filtered.length === 0) return [];

  const payload = filtered.map((it) => ({
    device_id: deviceId,
    date: dateISO,
    meal_name: it.meal_name || 'Breakfast',
    meal_time: it.meal_time || null,
    food_name: it.food_name,
    amount: it.amount,
    unit: it.unit,
    calories: Number(it.calories) || 0,
    protein_g: Number(it.protein_g) || 0,
    carbs_g: Number(it.carbs_g) || 0,
    fat_g: Number(it.fat_g) || 0,
    eaten: it.eaten !== false,
  }));

  const { data, error } = await foodTable().insert(payload).select();
  if (error) throw error;
  return data || [];
}
