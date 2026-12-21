import { useEffect, useRef, useState } from 'react';

export function loadJSON(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function saveJSON(key, value) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota exceeded — ignore */
  }
}

/** localStorage-backed state: loads once on mount, persists on change. */
export function useStoredState(key, initial) {
  const [state, setState] = useState(initial);
  const loadedRef = useRef(false);

  useEffect(() => {
    const stored = loadJSON(key, initial);
    setState(stored);
    loadedRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (loadedRef.current) saveJSON(key, state);
  }, [key, state]);

  return [state, setState];
}
