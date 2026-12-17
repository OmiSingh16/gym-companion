export const MUSCLE_GROUPS = [
  { id: 'chest', label: 'Chest', token: '--mg-chest' },
  { id: 'back', label: 'Back', token: '--mg-back' },
  { id: 'shoulders', label: 'Shoulders', token: '--mg-shoulders' },
  { id: 'biceps', label: 'Biceps', token: '--mg-biceps' },
  { id: 'triceps', label: 'Triceps', token: '--mg-triceps' },
  { id: 'legs', label: 'Legs', token: '--mg-legs' },
  { id: 'core', label: 'Core', token: '--mg-core' },
  { id: 'cardio', label: 'Cardio', token: '--mg-cardio' },
];

export const MUSCLE_GROUP_LABELS = MUSCLE_GROUPS.reduce((acc, g) => {
  acc[g.id] = g.label;
  return acc;
}, {});

export const EQUIPMENT = [
  'Barbell', 'Dumbbell', 'Machine', 'Cable', 'Bodyweight', 'Band', 'Other',
];

export const DIFFICULTY = ['Beginner', 'Intermediate', 'Advanced'];

export const DAYS = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday',
];
export const DAYS_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const MEAL_NAMES = [
  'Breakfast', 'Lunch', 'Evening Snacks', 'Dinner', 'Other Snacks',
];

export const FOOD_UNITS = ['g', 'ml', 'piece', 'cup', 'tbsp', 'serving'];
export const PLATFORMS = ['instagram', 'youtube', 'other'];
export const THEMES = ['dark', 'light', 'system'];
export const UNITS = ['metric', 'imperial'];
export const WEEK_STARTS = ['mon', 'sun'];

export const MACRO_COLORS = {
  protein: 'var(--macro-protein)',
  carbs: 'var(--macro-carbs)',
  fat: 'var(--macro-fat)',
};