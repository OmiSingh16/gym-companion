
'use client';

import { useCallback, useEffect, useState } from 'react';
import { useDevice } from '@/providers/DeviceProvider';
import { getSupabase } from '@/lib/supabase/client';
import { toISODate, formatLongDate, greetingForNow } from '@/lib/utils';
import { DAYS } from '@/lib/constants';

function dayNameFromDate(date) {
  const idx = date.getDay();
  return DAYS[idx === 0 ? 6 : idx - 1];
}

export function useDashboard() {
  const { deviceId, ready } = useDevice();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [userName, setUserName] = useState('');
  const [todayWorkout, setTodayWorkout] = useState(null);
  const [todayWorkoutExercises, setTodayWorkoutExercises] = useState([]);
  const [todaySession, setTodaySession] = useState(null);
  const [todayDiet, setTodayDiet] = useState({
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    targets: { calories: 2200, protein: 150, carbs: 250, fat: 70 },
    nextMeal: null,
  });
  const [weekly, setWeekly] = useState({
    days: [],
    sessionsCompleted: 0,
    sessionsPlanned: 0,
    totalVolume: 0,
    activeMinutes: 0,
  });
  const [recent, setRecent] = useState([]);
  const [streak, setStreak] = useState(0);
  const [exerciseCount, setExerciseCount] = useState(0);

  const load = useCallback(async () => {
    if (!deviceId) return;
    setLoading(true);
    setError(null);
    const supabase = getSupabase();
    const today = toISODate();
    const todayName = dayNameFromDate(new Date());

    try {
      const [settingsRes, exercisesRes, workoutsRes, workoutExRes, sessionsRes, foodRes, targetsRes] = await Promise.all([
        supabase.from('user_settings').select('name').eq('device_id', deviceId).maybeSingle(),
        supabase.from('exercises').select('id').eq('device_id', deviceId),
        supabase.from('workouts').select('*').eq('device_id', deviceId),
        supabase.from('workout_exercises').select('*').eq('device_id', deviceId),
        supabase
          .from('workout_sessions')
          .select('*')
          .eq('device_id', deviceId)
          .eq('status', 'completed')
          .order('date', { ascending: false })
          .order('created_at', { ascending: false })
          .limit(60),
        supabase
          .from('food_entries')
          .select('*')
          .eq('device_id', deviceId)
          .eq('date', today),
        supabase
          .from('daily_targets')
          .select('*')
          .eq('device_id', deviceId)
          .maybeSingle(),
      ]);

      if (settingsRes.data) setUserName(settingsRes.data.name || '');
      setExerciseCount((exercisesRes.data || []).length);

      const allWorkouts = workoutsRes.data || [];
      const allWorkoutEx = workoutExRes.data || [];
      const sessions = sessionsRes.data || [];
      const foods = foodRes.data || [];
      const targets = targetsRes.data || { calories: 2200, protein_g: 150, carbs_g: 250, fat_g: 70 };

      // ---- Today's workout (planned) ----
      const todayWorkouts = allWorkouts.filter((w) => w.day_of_week === todayName);
      const todayW = todayWorkouts[0] || null;
      setTodayWorkout(todayW);
      if (todayW) {
        setTodayWorkoutExercises(allWorkoutEx.filter((we) => we.workout_id === todayW.id));
      } else {
        setTodayWorkoutExercises([]);
      }

      // ---- Today's session (completed) ----
      const ts = sessions.find((s) => s.date === today);
      setTodaySession(ts || null);

      // ---- Diet totals ----
      const eaten = foods.filter((f) => f.eaten !== false);
      const dietTotals = eaten.reduce(
        (acc, f) => {
          acc.calories += Number(f.calories) || 0;
          acc.protein += Number(f.protein_g) || 0;
          acc.carbs += Number(f.carbs_g) || 0;
          acc.fat += Number(f.fat_g) || 0;
          return acc;
        },
        { calories: 0, protein: 0, carbs: 0, fat: 0 }
      );
      const nextUneaten = foods.find((f) => f.eaten === false) || null;
      setTodayDiet({
        ...dietTotals,
        targets: {
          calories: Number(targets.calories) || 2200,
          protein: Number(targets.protein_g) || 150,
          carbs: Number(targets.carbs_g) || 250,
          fat: Number(targets.fat_g) || 70,
        },
        nextMeal: nextUneaten,
      });

      // ---- Weekly ----
      const now = new Date();
      const dayOfWeek = now.getDay();
      const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
      const monday = new Date(now);
      monday.setDate(now.getDate() + mondayOffset);

      const weekDays = [];
      const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      let sessionsCompleted = 0;
      let sessionsPlanned = 0;
      let totalVolume = 0;
      let activeMinutes = 0;

      for (let i = 0; i < 7; i++) {
        const d = new Date(monday);
        d.setDate(monday.getDate() + i);
        const iso = toISODate(d);
        const fullDayName = DAYS[i];
        const daySessions = sessions.filter((s) => s.date === iso);
        const volume = daySessions.reduce((sum, s) => sum + (Number(s.total_volume) || 0), 0);
        const minutes = daySessions.reduce((sum, s) => sum + (Number(s.duration_minutes) || 0), 0);
        sessionsCompleted += daySessions.length;
        totalVolume += volume;
        activeMinutes += minutes;
        const plannedForDay = allWorkouts.some((w) => w.day_of_week === fullDayName);
        if (plannedForDay) sessionsPlanned++;
        weekDays.push({
          label: dayNames[i],
          iso,
          isToday: iso === today,
          hasSession: daySessions.length > 0,
          planned: plannedForDay,
          volume,
        });
      }

      setWeekly({
        days: weekDays,
        sessionsCompleted,
        sessionsPlanned,
        totalVolume,
        activeMinutes,
      });

      // ---- Streak (consecutive days with completed session) ----
      const completedDates = new Set(sessions.map((s) => s.date));
      let streakCount = 0;
      const cursor = new Date();
      // Allow streak to start from today OR yesterday
      if (!completedDates.has(today)) {
        cursor.setDate(cursor.getDate() - 1);
      }
      for (let i = 0; i < 365; i++) {
        const iso = toISODate(cursor);
        if (completedDates.has(iso)) {
          streakCount++;
          cursor.setDate(cursor.getDate() - 1);
        } else {
          break;
        }
      }
      setStreak(streakCount);

      // ---- Recent (last 6) ----
      setRecent(sessions.slice(0, 6));
    } catch (e) {
      console.error('Dashboard load error:', e);
      setError(e.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, [deviceId]);

  useEffect(() => {
    if (ready && deviceId) load();
  }, [ready, deviceId, load]);

  return {
    loading,
    error,
    reload: load,
    userName,
    greeting: greetingForNow(),
    todayLabel: formatLongDate(),
    todayWorkout,
    todayWorkoutExercises,
    todaySession,
    todayDiet,
    weekly,
    recent,
    streak,
    exerciseCount,
  };
}
