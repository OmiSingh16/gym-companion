
'use client';

import { useCallback, useEffect, useState } from 'react';
import { useDevice } from '@/providers/DeviceProvider';
import * as db from '@/lib/db/settings';
import { useTheme } from '@/providers/ThemeProvider';

export function useSettings() {
  const { deviceId, ready } = useDevice();
  const { theme, setTheme } = useTheme();

  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    if (!deviceId) return;
    setLoading(true);
    setError(null);
    try {
      const s = await db.getUserSettings(deviceId);
      setSettings(s || {});
    } catch (e) {
      console.error('Settings load error:', e);
      setError(e.message || 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  }, [deviceId]);

  useEffect(() => {
    if (ready && deviceId) reload();
  }, [ready, deviceId, reload]);

  const update = useCallback(async (patch) => {
    const row = await db.upsertUserSettings(deviceId, patch);
    setSettings(row);
    return row;
  }, [deviceId]);

  const updateTheme = useCallback((next) => {
    setTheme(next);
  }, [setTheme]);

  const exportData = useCallback(async () => {
    const data = await db.exportAll(deviceId);
    return data;
  }, [deviceId]);

  const importData = useCallback(async (payload, mode) => {
    await db.importAll(deviceId, payload, mode);
    await reload();
  }, [deviceId, reload]);

  const resetAll = useCallback(async () => {
    await db.resetAllData(deviceId);
    await reload();
  }, [deviceId, reload]);

  const resetDemoFlag = useCallback(async () => {
    await db.resetDemoSeededFlag(deviceId);
    await reload();
  }, [deviceId, reload]);

  return {
    settings,
    loading,
    error,
    reload,
    update,
    updateTheme,
    exportData,
    importData,
    resetAll,
    resetDemoFlag,
  };
}
