'use client';

import { useCallback, useEffect, useState } from 'react';
import { useDevice } from '@/providers/DeviceProvider';
import * as db from '@/lib/db/exercises';
import * as refDb from '@/lib/db/references';
import { maybeSeedDemo } from '@/lib/db/seed';

export function useExercises() {
  const { deviceId, ready } = useDevice();
  const [exercises, setExercises] = useState([]);
  const [referenceCounts, setReferenceCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    if (!deviceId) return;
    setError(null);
    try {
      const results = await Promise.all([
        db.listExercises(deviceId),
        refDb.listReferencesForDevice(deviceId),
      ]);
      const rows = results[0];
      const refs = results[1];
      setExercises(rows);
      const counts = {};
      for (const r of refs) {
        counts[r.exercise_id] = (counts[r.exercise_id] || 0) + 1;
      }
      setReferenceCounts(counts);
    } catch (e) {
      console.error('Failed to load exercises:', e);
      setError(e.message || 'Failed to load exercises');
    } finally {
      setLoading(false);
    }
  }, [deviceId]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!ready || !deviceId) return;
      setLoading(true);
      try {
        const res = await maybeSeedDemo(deviceId);
        if (res.seeded) console.log('Demo seeded ' + res.count + ' exercises');
      } catch (e) {
        console.error('Demo seed error (continuing):', e);
      }
      if (!cancelled) await reload();
    })();
    return () => { cancelled = true; };
  }, [ready, deviceId, reload]);

  const create = useCallback(async (input) => {
    const row = await db.createExercise(deviceId, input);
    setExercises((prev) => [row, ...prev]);
    return row;
  }, [deviceId]);

  const update = useCallback(async (id, patch) => {
    const row = await db.updateExercise(id, patch);
    setExercises((prev) => prev.map((e) => (e.id === id ? row : e)));
    return row;
  }, []);

  const remove = useCallback(async (id) => {
    await db.deleteExercise(id);
    setExercises((prev) => prev.filter((e) => e.id !== id));
    setReferenceCounts((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  const toggleFav = useCallback(async (id, next) => {
    setExercises((prev) => prev.map((e) => (e.id === id ? { ...e, is_favorite: next } : e)));
    try {
      await db.toggleFavorite(id, next);
    } catch (e) {
      setExercises((prev) => prev.map((e) => (e.id === id ? { ...e, is_favorite: !next } : e)));
      throw e;
    }
  }, []);

  return {
    exercises,
    referenceCounts,
    loading,
    error,
    reload,
    create,
    update,
    remove,
    toggleFav,
  };
}
