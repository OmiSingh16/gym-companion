import { getSupabase } from '@/lib/supabase/client';

const DEMO_EXERCISES = [
  {
    name: 'Barbell Bench Press',
    muscle_group: 'chest',
    secondary_muscles: ['triceps', 'shoulders'],
    equipment: 'Barbell',
    difficulty: 'Intermediate',
    steps: [
      'Lie flat on a bench, feet planted on the floor.',
      'Grip the bar slightly wider than shoulder-width.',
      'Lower the bar to mid-chest, elbows at 45 degrees.',
      'Press the bar back up until arms are fully extended.',
    ],
    cues: ['Retract shoulder blades', 'Drive feet into floor', 'Touch mid-chest'],
    mistakes: ['Flaring elbows out 90 degrees', 'Bouncing the bar off the chest'],
    is_favorite: true,
  },
  {
    name: 'Lat Pulldown',
    muscle_group: 'back',
    secondary_muscles: ['biceps'],
    equipment: 'Cable',
    difficulty: 'Beginner',
    steps: [
      'Sit with thighs secured under the pad.',
      'Grip the bar wider than shoulder-width, palms forward.',
      'Pull the bar down to upper chest, elbows down and back.',
      'Slowly return to start with control.',
    ],
    cues: ['Drive elbows down', 'Chest up', 'Squeeze lats at bottom'],
    mistakes: ['Leaning back too far', 'Using momentum'],
    is_favorite: false,
  },
  {
    name: 'Goblet Squat',
    muscle_group: 'legs',
    secondary_muscles: ['core'],
    equipment: 'Dumbbell',
    difficulty: 'Beginner',
    steps: [
      'Hold a dumbbell vertically against your chest.',
      'Feet shoulder-width apart, toes slightly out.',
      'Squat down keeping chest up and knees out.',
      'Drive through heels to stand.',
    ],
    cues: ['Chest up', 'Knees track over toes', 'Hips below parallel if mobility allows'],
    mistakes: ['Knees caving in', 'Rounding lower back'],
    is_favorite: false,
  },
  {
    name: 'Plank',
    muscle_group: 'core',
    secondary_muscles: ['shoulders'],
    equipment: 'Bodyweight',
    difficulty: 'Beginner',
    steps: [
      'Start on forearms and toes, elbows under shoulders.',
      'Body in a straight line head to heels.',
      'Brace core and glutes.',
      'Hold for prescribed time.',
    ],
    cues: ['Neutral spine', 'Squeeze glutes', 'Don\'t drop hips'],
    mistakes: ['Hips too high', 'Hips sagging', 'Holding breath'],
    is_favorite: true,
  },
  {
    name: 'Dumbbell Bicep Curl',
    muscle_group: 'biceps',
    secondary_muscles: [],
    equipment: 'Dumbbell',
    difficulty: 'Beginner',
    steps: [
      'Stand with dumbbells at your sides, palms forward.',
      'Curl the weight up keeping elbows close to torso.',
      'Squeeze at top, then lower slowly.',
    ],
    cues: ['Elbows pinned to sides', 'No swinging'],
    mistakes: ['Using momentum', 'Elbows drifting forward'],
    is_favorite: false,
  },
  {
    name: 'Triceps Rope Pushdown',
    muscle_group: 'triceps',
    secondary_muscles: [],
    equipment: 'Cable',
    difficulty: 'Beginner',
    steps: [
      'Attach rope to high pulley, grip with both hands.',
      'Stand upright, elbows tight to torso.',
      'Push rope down until arms fully extended.',
      'Split the rope at the bottom for extra squeeze.',
      'Slowly return to 90-degree elbow bend.',
    ],
    cues: ['Elbows fixed', 'Split rope at bottom'],
    mistakes: ['Leaning forward', 'Moving elbows'],
    is_favorite: false,
  },
  {
    name: 'Overhead Press',
    muscle_group: 'shoulders',
    secondary_muscles: ['triceps'],
    equipment: 'Barbell',
    difficulty: 'Intermediate',
    steps: [
      'Stand with bar racked on upper chest, grip just outside shoulders.',
      'Brace core, squeeze glutes.',
      'Press the bar overhead, moving head slightly back.',
      'Lock out at top, bar over mid-foot.',
      'Lower with control to rack position.',
    ],
    cues: ['Brace hard', 'Bar path straight', 'Don\'t arch lower back'],
    mistakes: ['Excessive low-back arch', 'Pressing in front of head'],
    is_favorite: false,
  },
  {
    name: 'Treadmill Walk',
    muscle_group: 'cardio',
    secondary_muscles: [],
    equipment: 'Machine',
    difficulty: 'Beginner',
    steps: [
      'Start at a comfortable walking pace.',
      'Maintain upright posture, arms swinging naturally.',
      'Aim for a target heart rate or duration.',
    ],
    cues: ['Steady breathing', 'Light arm swing'],
    mistakes: ['Holding handrails', 'Overstriding'],
    is_favorite: false,
  },
];

export async function maybeSeedDemo(deviceId) {
  const supabase = getSupabase();

  // Check if settings row exists
  const { data: settings, error: selErr } = await supabase
    .from('user_settings')
    .select('id, demo_seeded')
    .eq('device_id', deviceId)
    .maybeSingle();

  if (selErr) throw selErr;

  // If settings exists and demo already seeded, skip
  if (settings && settings.demo_seeded) {
    return { seeded: false, reason: 'already-seeded' };
  }

  // Check if user already has any exercises — don't overwrite real data
  const { data: existing, error: exErr } = await supabase
    .from('exercises')
    .select('id')
    .eq('device_id', deviceId)
    .limit(1);
  if (exErr) throw exErr;

  if (existing && existing.length > 0) {
    // User already has data, don't seed. Mark as seeded.
    if (settings) {
      await supabase.from('user_settings').update({ demo_seeded: true }).eq('id', settings.id);
    } else {
      await supabase.from('user_settings').insert({ device_id: deviceId, demo_seeded: true });
    }
    return { seeded: false, reason: 'has-data' };
  }

  // Seed exercises
  const rows = DEMO_EXERCISES.map((e) => ({ ...e, device_id: deviceId }));
  const { error: insErr } = await supabase.from('exercises').insert(rows);
  if (insErr) throw insErr;

  // Upsert settings
  if (settings) {
    await supabase.from('user_settings').update({ demo_seeded: true }).eq('id', settings.id);
  } else {
    await supabase.from('user_settings').insert({ device_id: deviceId, demo_seeded: true });
  }

  return { seeded: true, count: rows.length };
}