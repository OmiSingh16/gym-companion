
'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDevice } from '@/providers/DeviceProvider';
import * as db from '@/lib/db/diet';

export function useDiet(dateISO) {
  const { deviceId, ready } = useDevice();

  const [entries, setEntries] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [targets, setTargets] = useState({
    calories: 2200,
    protein_g: 150,
    carbs_g: 250,
    fat_g: 70,
    water_ml: 3000,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    if (!deviceId || !dateISO) return;
    setLoading(true);
    setError(null);
    try {
      const [entriesData, targetsData, templatesData] = await Promise.all([
        db.listFoodEntries(deviceId, dateISO),
        db.getDailyTargets(deviceId),
        db.listTemplates(deviceId),
      ]);
      setEntries(entriesData || []);
      if (targetsData) {
        setTargets({
          calories: Number(targetsData.calories) || 2200,
          protein_g: Number(targetsData.protein_g) || 150,
          carbs_g: Number(targetsData.carbs_g) || 250,
          fat_g: Number(targetsData.fat_g) || 70,
          water_ml: Number(targetsData.water_ml) || 3000,
        });
      }
      setTemplates(templatesData || []);
    } catch (e) {
      console.error('Diet load error:', e);
      setError(e.message || 'Failed to load diet');
    } finally {
      setLoading(false);
    }
  }, [deviceId, dateISO]);

  useEffect(() => {
    if (ready && deviceId && dateISO) reload();
  }, [ready, deviceId, dateISO, reload]);

  const totals = useMemo(() => {
    const eaten = entries.filter((e) => e.eaten !== false);
    return eaten.reduce(
      (acc, e) => {
        acc.calories += Number(e.calories) || 0;
        acc.protein += Number(e.protein_g) || 0;
        acc.carbs += Number(e.carbs_g) || 0;
        acc.fat += Number(e.fat_g) || 0;
        return acc;
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  }, [entries]);

  const plannedTotals = useMemo(() => {
    const uneaten = entries.filter((e) => e.eaten === false);
    return uneaten.reduce(
      (acc, e) => {
        acc.calories += Number(e.calories) || 0;
        return acc;
      },
      { calories: 0 }
    );
  }, [entries]);

  const addEntry = useCallback(async (input) => {
    const row = await db.createFoodEntry(deviceId, { ...input, date: dateISO });
    setEntries((prev) => [...prev, row]);
    return row;
  }, [deviceId, dateISO]);

  const updateEntry = useCallback(async (id, patch) => {
    const row = await db.updateFoodEntry(id, patch);
    setEntries((prev) => prev.map((e) => (e.id === id ? row : e)));
    return row;
  }, []);

  const removeEntry = useCallback(async (id) => {
    // Save snapshot for undo
    const snapshot = entries.find((e) => e.id === id);
    setEntries((prev) => prev.filter((e) => e.id !== id));
    try {
      await db.deleteFoodEntry(id);
    } catch (e) {
      // Revert on failure
      if (snapshot) setEntries((prev) => [...prev, snapshot]);
      throw e;
    }
    return snapshot;
  }, [entries]);

  // Undo a deletion — re-inserts the same data
  const restoreEntry = useCallback(async (snapshot) => {
    if (!snapshot) return null;
    const row = await db.createFoodEntry(deviceId, {
      date: dateISO,
      meal_name: snapshot.meal_name,
      meal_time: snapshot.meal_time,
      food_name: snapshot.food_name,
      amount: snapshot.amount,
      unit: snapshot.unit,
      calories: snapshot.calories,
      protein_g: snapshot.protein_g,
      carbs_g: snapshot.carbs_g,
      fat_g: snapshot.fat_g,
      eaten: snapshot.eaten,
    });
    setEntries((prev) => [...prev, row]);
    return row;
  }, [deviceId, dateISO]);

  const toggleEaten = useCallback(async (id, next) => {
    const row = await db.updateFoodEntry(id, { eaten: next });
    setEntries((prev) => prev.map((e) => (e.id === id ? row : e)));
    return row;
  }, []);

  const saveTargets = useCallback(async (input) => {
    const row = await db.upsertDailyTargets(deviceId, input);
    setTargets({
      calories: Number(row.calories) || 2200,
      protein_g: Number(row.protein_g) || 150,
      carbs_g: Number(row.carbs_g) || 250,
      fat_g: Number(row.fat_g) || 70,
      water_ml: Number(row.water_ml) || 3000,
    });
    return row;
  }, [deviceId]);

  const copyFromDate = useCallback(async (fromDateISO) => {
    const created = await db.copyDayEntries(deviceId, fromDateISO, dateISO);
    if (created.length > 0) setEntries((prev) => [...prev, ...created]);
    return created.length;
  }, [deviceId, dateISO]);

  // Save current day's entries as a template
  const saveDayAsTemplate = useCallback(async (name) => {
    const items = entries.map((e) => ({
      meal_name: e.meal_name,
      meal_time: e.meal_time,
      food_name: e.food_name,
      amount: e.amount,
      unit: e.unit,
      calories: e.calories,
      protein_g: e.protein_g,
      carbs_g: e.carbs_g,
      fat_g: e.fat_g,
      eaten: e.eaten,
    }));
    const row = await db.createTemplate(deviceId, { name, items });
    setTemplates((prev) => [row, ...prev]);
    return row;
  }, [deviceId, entries]);

  const deleteTemplate = useCallback(async (id) => {
    await db.deleteTemplate(id);
    setTemplates((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const applyTemplate = useCallback(async (templateId) => {
    const created = await db.applyTemplate(deviceId, templateId, dateISO);
    if (created.length > 0) setEntries((prev) => [...prev, ...created]);
    return created.length;
  }, [deviceId, dateISO]);

  return {
    entries,
    templates,
    targets,
    totals,
    plannedTotals,
    loading,
    error,
    reload,
    addEntry,
    updateEntry,
    removeEntry,
    restoreEntry,
    toggleEaten,
    saveTargets,
    copyFromDate,
    saveDayAsTemplate,
    deleteTemplate,
    applyTemplate,
  };
}
