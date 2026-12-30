import { useSyncExternalStore } from "react";

import { getLocalDate } from "@/utils/localDate";

/**
 * Today in the user's time zone, YYYY-MM-DD. The server doesn't know the time
 * zone, so the first render uses the UTC day and never mismatches on hydration.
 */
export function useToday(): string {
  return useSyncExternalStore(subscribe, getLocalDate, getUtcDate);
}

function subscribe(onChange: () => void): () => void {
  /* A tab left open overnight shows the new day once it is back in view. */
  document.addEventListener("visibilitychange", onChange);

  return () => document.removeEventListener("visibilitychange", onChange);
}

function getUtcDate(): string {
  return new Date().toISOString().slice(0, 10);
}
