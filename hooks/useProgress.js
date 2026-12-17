'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDevice } from '@/providers/DeviceProvider';
import * as db from '@/lib/db/progress';
import { toISODate } from '@/lib/utils';

function daysBetween(a, b) {
  const da = new Date(a + 'T00:00:00');
  const dbb = new Date(b + 'T00:00:00');
  return Math.round((dbb - da) / (1000 * 60 * 60 * 24));
}

export function useProgress() {
  const { deviceId, ready } = useDevice();

  const [sessions, setSessions] = useState([]);
  const [sets, setSets] = useState([]);
  const [weights, setWeights] = useState([]);
  const [measurements, setMeasurements] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    if (!deviceId) return;
    setLoading(true);
    setError(null);
    try {
      const [sessionsData, setsData, weightsData, measurementsData, settingsData] = await Promise.all([
        db.listCompletedSessions(deviceId),
        db.listSetsWithDates(deviceId),
        db.listBodyWeight(deviceId),
        db.listMeasurements(deviceId),
        db.getUserSettings(deviceId),
      ]);
      setSessions(sessionsData);
      setSets(setsData);
      setWeights(weightsData);
      setMeasurements(measurementsData);
      setSettings(settingsData);
    } catch (e) {
      console.error('Progress load error:', e);
      setError(e.message || 'Failed to load progress');
    } finally {
      setLoading(false);
    }
  }, [deviceId]);

  useEffect(() => {
    if (ready && deviceId) reload();
  }, [ready, deviceId, reload]);

  // ------- Streak (consecutive days) -------
  const streak = useMemo(() => {
    const dates = new Set(sessions.map((s) => s.date));
    const today = toISODate();
    let cursor = new Date();
    if (!dates.has(today)) {
      cursor.setDate(cursor.getDate() - 1);
    }
    let count = 0;
    for (let i = 0; i < 365; i++) {
      const iso = toISODate(cursor);
      if (dates.has(iso)) {
        count++;
        cursor.setDate(cursor.getDate() - 1);
      } else break;
    }
    return count;
  }, [sessions]);

  // ------- Weight -------
  const currentWeight = weights.length > 0 ? Number(weights[0].weight_kg) : null;
  const goalWeight = settings?.weight_goal_kg != null ? Number(settings.weight_goal_kg) : null;

  const addWeight = useCallback(async (input) => {
    const row = await db.createBodyWeight(deviceId, input);
    setWeights((prev) => [row, ...prev].sort((a, b) => (a.date < b.date ? 1 : -1)));
    return row;
  }, [deviceId]);

  const updateWeight = useCallback(async (id, patch) => {
    const row = await db.updateBodyWeight(id, patch);
    setWeights((prev) =>
      prev.map((w) => (w.id === id ? row : w)).sort((a, b) => (a.date < b.date ? 1 : -1))
    );
    return row;
  }, []);

  const deleteWeight = useCallback(async (id) => {
    await db.deleteBodyWeight(id);
    setWeights((prev) => prev.filter((w) => w.id !== id));
  }, []);

  const restoreWeight = useCallback(async (snapshot) => {
    const row = await db.createBodyWeight(deviceId, {
      date: snapshot.date,
      weight_kg: snapshot.weight_kg,
      note: snapshot.note,
    });
    setWeights((prev) => [row, ...prev].sort((a, b) => (a.date < b.date ? 1 : -1)));
    return row;
  }, [deviceId]);

  const addMeasurement = useCallback(async (input) => {
    const row = await db.upsertMeasurement(deviceId, input);
    setMeasurements((prev) => [row, ...prev]);
    return row;
  }, [deviceId]);

  const setGoalWeight = useCallback(async (kg) => {
    const row = await db.updateUserSettings(deviceId, {
      weight_goal_kg: kg === '' || kg == null ? null : Number(kg),
    });
    setSettings(row);
    return row;
  }, [deviceId]);

  // ------- Strength: aggregate per exercise per session -------
  const exercisePerformance = useMemo(() => {
    // Map exerciseId → [{date, sets: [...]}]
    const byExercise = {};
    for (const set of sets) {
      if (!set.date) continue;
      if (!byExercise[set.exercise_id]) byExercise[set.exercise_id] = {};
      if (!byExercise[set.exercise_id][set.date]) {
        byExercise[set.exercise_id][set.date] = [];
      }
      byExercise[set.exercise_id][set.date].push(set);
    }
    const result = {};
    for (const exId of Object.keys(byExercise)) {
      const sessionsArr = Object.entries(byExercise[exId]).map(([date, setsArr]) => {
        const heaviest = Math.max(...setsArr.map((s) => Number(s.weight_kg) || 0));
        const reps = setsArr.map((s) => Number(s.reps) || 0);
        const volume = setsArr.reduce(
          (sum, s) => sum + (Number(s.reps) || 0) * (Number(s.weight_kg) || 0),
          0
        );
        const est1RM = heaviest ? Math.round(heaviest * (1 + Math.max(...reps) / 30)) : 0;
        return {
          date,
          heaviest,
          est1RM,
          volume,
          reps: reps.reduce((a, b) => a + b, 0),
          sets: setsArr.length,
        };
      });
      sessionsArr.sort((a, b) => (a.date < b.date ? -1 : 1));
      result[exId] = sessionsArr;
    }
    return result;
  }, [sets]);

  // Overview stats
  const overviewStats = useMemo(() => {
    const now = new Date();
    const weekAgo = new Date(now);
    weekAgo.setDate(now.getDate() - 7);
    const monthAgo = new Date(now);
    monthAgo.setDate(now.getDate() - 30);
    const prevWeekStart = new Date(weekAgo);
    prevWeekStart.setDate(weekAgo.getDate() - 7);

    const inRange = (date, from, to) => {
      const d = new Date(date + 'T00:00:00');
      return d >= from && d <= to;
    };

    const thisWeek = sessions.filter((s) => inRange(s.date, weekAgo, now));
    const prevWeek = sessions.filter((s) => inRange(s.date, prevWeekStart, weekAgo));
    const last30 = sessions.filter((s) => inRange(s.date, monthAgo, now));

    const totalVol = sessions.reduce((sum, s) => sum + (Number(s.total_volume) || 0), 0);
    const prevTotalVol = sessions
      .filter((s) => inRange(s.date, prevWeekStart, weekAgo))
      .reduce((sum, s) => sum + (Number(s.total_volume) || 0), 0);

    const avgPerWeek = last30.length / 30 * 7;

    return {
      totalWorkouts: sessions.length,
      thisWeekCount: thisWeek.length,
      prevWeekCount: prevWeek.length,
      totalVolume: totalVol,
      prevWeekVolume: prevTotalVol,
      streak,
      avgPerWeek: Math.round(avgPerWeek * 10) / 10,
    };
  }, [sessions, streak]);

  return {
    sessions,
    sets,
    weights,
    measurements,
    settings,
    loading,
    error,
    reload,
    streak,
    currentWeight,
    goalWeight,
    addWeight,
    updateWeight,
    deleteWeight,
    restoreWeight,
    addMeasurement,
    setGoalWeight,
    exercisePerformance,
    overviewStats,
  };
}
