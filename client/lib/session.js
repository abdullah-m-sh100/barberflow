'use client';
import { useSyncExternalStore } from 'react';

// Token + user kept in localStorage; components subscribe via useSession().
const KEY = 'bf.session';
const listeners = new Set();
let cache;

function read() {
  if (typeof window === 'undefined') return null;
  if (cache === undefined) {
    try { cache = JSON.parse(localStorage.getItem(KEY)) || null; } catch { cache = null; }
  }
  return cache;
}

function write(value) {
  cache = value;
  if (value) localStorage.setItem(KEY, JSON.stringify(value));
  else localStorage.removeItem(KEY);
  listeners.forEach((l) => l());
}

export const getToken = () => read()?.token ?? null;
export const saveSession = ({ token, user }) => write({ token, user });
export const clearSession = () => write(null);

const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };

/** { user, token } or null. `ready` is false during SSR / first paint. */
export function useSession() {
  const session = useSyncExternalStore(subscribe, read, () => undefined);
  return { session: session ?? null, ready: session !== undefined };
}
