import { useCallback, useEffect, useState } from "react";

export function useLocalState<T>(key: string, defaultValue: T): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(defaultValue);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored !== null) {
        /* Deliberate one-time hydration from localStorage: the first render
         * must use defaultValue (SSR has no localStorage), then sync once
         * after mount. */
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setValue(JSON.parse(stored) as T);
        return;
      }
    } catch {
      // ignore
    }
    try {
      localStorage.setItem(key, JSON.stringify(defaultValue));
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = useCallback(
    (next: T) => {
      setValue(next);
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch (err) {
        console.error("Failed to save to localStorage:", err);
      }
    },
    [key],
  );

  return [value, set];
}
