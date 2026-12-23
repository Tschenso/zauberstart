"use client";

import { useSyncExternalStore } from "react";

// Lebenspunkte und Zugschritt gelten nur für diesen Browser-Tab. So überstehen
// sie ein Neuladen am Spieltisch und verschwinden beim Schließen des Tabs.
const values = new Map<string, number>();
const listeners = new Set<() => void>();

function read(key: string, initial: number) {
  const known = values.get(key);
  if (known !== undefined) return known;
  let value = initial;
  try {
    const stored = window.sessionStorage.getItem(`zauberstart.${key}`);
    if (stored !== null && /^-?\d{1,4}$/.test(stored)) value = Number(stored);
  } catch {
    // Ohne Speicherzugriff zählt die Seite nur im laufenden Aufruf.
  }
  values.set(key, value);
  return value;
}

function write(key: string, value: number) {
  values.set(key, value);
  try {
    window.sessionStorage.setItem(`zauberstart.${key}`, String(value));
  } catch {
    // Siehe oben.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useTabNumber(key: string, initial: number) {
  const value = useSyncExternalStore(
    subscribe,
    () => read(key, initial),
    () => initial,
  );
  const update = (next: (current: number) => number) =>
    write(key, next(read(key, initial)));
  return [value, update] as const;
}
