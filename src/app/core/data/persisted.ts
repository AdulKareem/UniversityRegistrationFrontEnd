import { effect, signal, WritableSignal } from '@angular/core';

/**
 * A signal that survives page reloads (localStorage). Must be called in an injection context
 * (service field initialiser). Remove this helper when the data comes from the Web API.
 */
export function persisted<T>(key: string, initial: T[]): WritableSignal<T[]> {
  let start = initial;
  try {
    const raw = localStorage.getItem('ucr.v1.' + key);
    if (raw) start = JSON.parse(raw) as T[];
  } catch {
    /* ignore corrupt / unavailable storage */
  }
  const state = signal<T[]>(start);
  effect(() => {
    const value = state();
    try {
      localStorage.setItem('ucr.v1.' + key, JSON.stringify(value));
    } catch {
      /* storage full or blocked */
    }
  });
  return state;
}

export function nextId(items: { id: number }[]): number {
  return items.reduce((max, i) => Math.max(max, i.id), 0) + 1;
}
