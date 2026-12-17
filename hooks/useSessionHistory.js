'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDevice } from '@/providers/DeviceProvider';
import { getSupabase } from '@/lib/supabase/client';

function getWeekStart(dateStr) {
  // Return Monday of the week containing dateStr
  const d = new Date(dateStr + 'T00:00:00');
  const day = d.getDay(); // 0=Sun
  const diff = day === 0 ? -6 : 1 - day;
  const monday = new Date(d);
  monday.setDate(d.getDate() + diff);
  monday.setHours(0, 0, 0, 0);
  return monday;
}

function weekKey(dateStr) {
  const monday = getWeekStart(dateStr);
  return monday.toISOString().slice(0, 10);
}

function weekLabel(dateStr) {
  const monday = getWeekStart(dateStr);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const thisMonday = getWeekStart(now.toISOString().slice(0, 10));
  const lastMonday = new Date(thisMonday);
  lastMonday.setDate(thisMonday.getDate() - 7);

  if (monday.getTime() === thisMonday.getTime()) return 'THIS WEEK';
  if (monday.getTime() === lastMonday.getTime()) return 'LAST WEEK';

  const fmt = (d) =>
    d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }).toUpperCase();
  return fmt(monday) + ' - ' + fmt(sunday);
}

export function useSessionHistory() {
  const { deviceId, ready } = useDevice();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!deviceId) return;
    setLoading(true);
    setError(null);
    try {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('workout_sessions')
        .select('*')
        .eq('device_id', deviceId)
        .eq('status', 'completed')
        .order('date', { ascending: false })
        .order('created_at', { ascending: false });
      if (error) throw error;
      setSessions(data || []);
    } catch (e) {
      console.error('Session history load error:', e);
      setError(e.message || 'Failed to load history');
    } finally {
      setLoading(false);
    }
  }, [deviceId]);

  useEffect(() => {
    if (ready && deviceId) load();
  }, [ready, deviceId, load]);

  // Group sessions by week
  const grouped = useMemo(() => {
    const map = new Map();
    for (const s of sessions) {
      const key = weekKey(s.date);
      if (!map.has(key)) {
        map.set(key, { key, label: weekLabel(s.date), sessions: [] });
      }
      map.get(key).sessions.push(s);
    }
    return Array.from(map.values());
  }, [sessions]);

  // Unique workout names for filter
  const workoutNames = useMemo(() => {
    const set = new Set();
    for (const s of sessions) {
      if (s.workout_name) set.add(s.workout_name);
    }
    return Array.from(set).sort();
  }, [sessions]);

  // Fetch sets for a session
  const fetchSessionSets = useCallback(async (sessionId) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('session_sets')
      .select('*')
      .eq('session_id', sessionId)
      .order('id', { ascending: true });
    if (error) throw error;
    return data || [];
  }, []);

  const removeSession = useCallback(async (id) => {
    const supabase = getSupabase();
    const { error } = await supabase.from('workout_sessions').delete().eq('id', id);
    if (error) throw error;
    setSessions((prev) => prev.filter((s) => s.id !== id));
  }, []);

  return {
    sessions,
    grouped,
    workoutNames,
    loading,
    error,
    reload: load,
    fetchSessionSets,
    removeSession,
  };
}
