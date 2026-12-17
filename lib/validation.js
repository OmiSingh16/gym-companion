import { MUSCLE_GROUPS } from './constants';

export function validateExercise(input) {
  const errors = {};
  if (!input?.name || !input.name.trim()) errors.name = 'Name is required.';
  else if (input.name.length > 60) errors.name = 'Keep the name under 60 characters.';

  const validGroups = MUSCLE_GROUPS.map((g) => g.id);
  if (!input?.muscle_group) errors.muscle_group = 'Pick a muscle group.';
  else if (!validGroups.includes(input.muscle_group)) errors.muscle_group = 'Invalid group.';

  if (input?.cues && input.cues.length > 5) errors.cues = 'Up to 5 cues.';
  return errors;
}

export function validateReference(ref) {
  const errors = {};
  if (!ref?.url) errors.url = 'Enter a link starting with https://';
  else if (!/^https?:\/\//i.test(ref.url)) errors.url = 'Enter a link starting with https://';
  else {
    try {
      new URL(ref.url);
    } catch {
      errors.url = 'That link doesn’t look valid.';
    }
  }
  return errors;
}

export function validateFood(input) {
  const errors = {};
  if (!input?.food_name || !input.food_name.trim()) errors.food_name = 'Food name is required.';
  if (input?.calories !== '' && input?.calories != null) {
    const c = Number(input.calories);
    if (Number.isNaN(c) || c < 0 || c > 5000) errors.calories = 'Enter calories between 0 and 5000.';
  }
  for (const key of ['protein_g', 'carbs_g', 'fat_g']) {
    if (input?.[key] !== '' && input?.[key] != null) {
      const v = Number(input[key]);
      if (Number.isNaN(v) || v < 0 || v > 500) errors[key] = 'Enter a value between 0 and 500 g.';
    }
  }
  return errors;
}

export function validateWeight(input) {
  const errors = {};
  if (input?.weight_kg === '' || input?.weight_kg == null) {
    errors.weight_kg = 'Enter your weight.';
  } else {
    const v = Number(input.weight_kg);
    if (Number.isNaN(v) || v < 20 || v > 400) errors.weight_kg = 'Enter a weight between 20 and 400 kg.';
  }
  return errors;
}

export function validateReps(reps) {
  if (reps === '' || reps == null) return 'Enter reps.';
  const n = Number(reps);
  if (!Number.isInteger(n) || n < 1 || n > 100) return 'Enter reps between 1 and 100.';
  return null;
}