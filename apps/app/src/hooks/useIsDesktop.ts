import { useSyncExternalStore } from "react";

export function useIsDesktop(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => navigator.maxTouchPoints === 0,
    () => true,
  );
}
