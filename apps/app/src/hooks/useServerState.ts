import { useEffect, useState } from "react";

import { useDebounce } from "@/hooks/useDebounce";
import { useRefState } from "@/hooks/useRefState";

export function useServerState<T>(
  serverValue: T | undefined,
  defaultValue: T,
  onSave: (value: T) => void,
  delay = 500,
): [T, (value: T) => void] {
  const [localValue, setLocalValue] = useState<T | null>(null);
  const debouncedValue = useDebounce(localValue, delay);
  const onSaveRef = useRefState(onSave);

  useEffect(() => {
    if (debouncedValue === null) return;
    onSaveRef.current(debouncedValue);
  }, [debouncedValue, onSaveRef]);

  return [localValue ?? serverValue ?? defaultValue, (v: T) => setLocalValue(v)];
}
