import type { TSessionStats } from "@/types/stats";

import { PENDING_SESSIONS_KEY } from "@/constants/storage";

export function loadPendingSessions(): TSessionStats[] {
  try {
    return JSON.parse(localStorage.getItem(PENDING_SESSIONS_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function appendPendingSession(data: TSessionStats): void {
  const sessions = loadPendingSessions();
  localStorage.setItem(PENDING_SESSIONS_KEY, JSON.stringify([...sessions, data]));
}

export function clearPendingSessions(): void {
  localStorage.removeItem(PENDING_SESSIONS_KEY);
}
