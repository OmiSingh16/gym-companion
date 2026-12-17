'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDevice } from '@/providers/DeviceProvider';
import * as sessionsDb from '@/lib/db/sessions';
import { toISODate } from '@/lib/utils';

export function useActiveSession({ todayWorkout, exercisesByWorkout, exerciseMap }) {
  const { deviceId } = useDevice();

  const [session, setSession] = useState(null);
  const [sets, setSets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [startedAt, setStartedAt] = useState(null);
  const [restTimer, setRestTimer] = useState(null);

  const startTimeRef = useRef(null);
  const timerRef = useRef(null);

  const today = toISODate();

  const loadExisting = useCallback(async () => {
    if (!deviceId) return;
    setLoading(true);
    setError(null);
    try {
      const existing = await sessionsDb.getTodaySession(deviceId, today);
      if (existing) {
        setSession(existing);
        const existingSets = await sessionsDb.listSessionSets(existing.id);
        setSets(existingSets);
        const started = new Date(existing.created_at).getTime();
        startTimeRef.current = started;
        setStartedAt(started);
        setElapsedSec(Math.floor((Date.now() - started) / 1000));
      }
    } catch (e) {
      console.error('Load existing session error:', e);
    } finally {
      setLoading(false);
    }
  }, [deviceId, today]);

  useEffect(() => {
    loadExisting();
  }, [loadExisting]);

  // Elapsed timer tick ? ONLY while session is in_progress
  useEffect(() => {
    if (!session || session.status !== 'in_progress') {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      const started = startTimeRef.current || Date.now();
      setElapsedSec(Math.floor((Date.now() - started) / 1000));
    }, 1000);
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [session]);

  const startSession = useCallback(async () => {
    if (!deviceId || !todayWorkout) return;
    if (session) return session;
    try {
      const created = await sessionsDb.createSession(deviceId, {
        workout_id: todayWorkout.id,
        workout_name: todayWorkout.name,
        date: today,
      });
      setSession(created);
      const now = Date.now();
      startTimeRef.current = now;
      setStartedAt(now);
      setElapsedSec(0);
      return created;
    } catch (e) {
      setError(e.message || 'Failed to start session');
      throw e;
    }
  }, [deviceId, todayWorkout, today, session]);

  const toggleSetComplete = useCallback(async (exerciseId, setNumber, reps, weightKg) => {
    if (!session) return;
    const existing = sets.find(
      (s) => s.exercise_id === exerciseId && s.set_number === setNumber
    );

    if (existing && existing.completed) {
      const prev = sets;
      setSets((prevSets) => prevSets.filter((s) => s.id !== existing.id));
      try {
        await sessionsDb.deleteSessionSet(existing.id);
      } catch (e) {
        setSets(prev);
        throw e;
      }
      return;
    }

    if (existing && !existing.completed) {
      const updated = await sessionsDb.updateSessionSet(existing.id, {
        reps: Number(reps),
        weight_kg: weightKg === '' ? null : Number(weightKg),
        completed: true,
      });
      setSets((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      return updated;
    }

    const created = await sessionsDb.createSessionSet(deviceId, {
      session_id: session.id,
      exercise_id: exerciseId,
      set_number: setNumber,
      reps: Number(reps),
      weight_kg: weightKg === '' ? null : Number(weightKg),
    });
    setSets((prev) => [...prev, created]);
    return created;
  }, [session, sets, deviceId]);

  const isSetCompleted = useCallback((exerciseId, setNumber) => {
    return sets.some(
      (s) => s.exercise_id === exerciseId && s.set_number === setNumber && s.completed
    );
  }, [sets]);

  const getSetRecord = useCallback((exerciseId, setNumber) => {
    return sets.find((s) => s.exercise_id === exerciseId && s.set_number === setNumber) || null;
  }, [sets]);

  const startRestTimer = useCallback((seconds) => {
    setRestTimer({ endsAt: Date.now() + seconds * 1000, totalSec: seconds });
  }, []);

  const skipRestTimer = useCallback(() => {
    setRestTimer(null);
  }, []);

  const adjustRestTimer = useCallback((delta) => {
    setRestTimer((prev) => {
      if (!prev) return prev;
      const next = { ...prev, endsAt: prev.endsAt + delta * 1000 };
      if (next.endsAt <= Date.now()) return null;
      return next;
    });
  }, []);

  const finishSession = useCallback(async ({ durationMinutes, totalVolume, notes }) => {
    if (!session) return;
    // Save to DB
    await sessionsDb.updateSession(session.id, {
      duration_minutes: durationMinutes,
      total_volume: totalVolume,
      notes: notes || null,
      status: 'completed',
    });
    // Clear all state ? session ended
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setSession(null);
    setSets([]);
    setElapsedSec(0);
    setStartedAt(null);
    startTimeRef.current = null;
    setRestTimer(null);
  }, [session]);

  const totalSetsPlanned = useMemo(() => {
    if (!todayWorkout) return 0;
    const rows = exercisesByWorkout[todayWorkout.id] || [];
    return rows.reduce((sum, r) => sum + (Number(r.sets) || 3), 0);
  }, [todayWorkout, exercisesByWorkout]);

  const totalSetsCompleted = sets.filter((s) => s.completed).length;

  const exerciseProgress = useMemo(() => {
    if (!todayWorkout) return {};
    const rows = exercisesByWorkout[todayWorkout.id] || [];
    const progress = {};
    for (const r of rows) {
      const done = sets.filter(
        (s) => s.exercise_id === r.exercise_id && s.completed
      ).length;
      progress[r.exercise_id] = { completed: done, planned: r.sets };
    }
    return progress;
  }, [todayWorkout, exercisesByWorkout, sets]);

  return {
    session,
    sets,
    loading,
    error,
    elapsedSec,
    startedAt,
    restTimer,
    totalSetsPlanned,
    totalSetsCompleted,
    exerciseProgress,
    startSession,
    toggleSetComplete,
    isSetCompleted,
    getSetRecord,
    startRestTimer,
    skipRestTimer,
    adjustRestTimer,
    finishSession,
    reload: loadExisting,
  };
}
