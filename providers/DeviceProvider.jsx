'use client';

import { createContext, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'gym-companion:device-id';
const DeviceContext = createContext({ deviceId: null, ready: false });

export function useDevice() {
  return useContext(DeviceContext);
}

function getOrCreateDeviceId() {
  if (typeof window === 'undefined') return null;
  try {
    let id = localStorage.getItem(STORAGE_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(STORAGE_KEY, id);
    }
    return id;
  } catch {
    return 'device-' + Math.random().toString(36).slice(2);
  }
}

export default function DeviceProvider({ children }) {
  const [deviceId, setDeviceId] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setDeviceId(getOrCreateDeviceId());
    setReady(true);
  }, []);

  return (
    <DeviceContext.Provider value={{ deviceId, ready }}>{children}</DeviceContext.Provider>
  );
}