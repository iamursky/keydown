import type { TSessionStats } from "@keydown/schemas";

const DAY_MS = 86_400_000;

/**
 * The day a session counts towards. The client sends the day in the user's
 * time zone, which is never more than one day away from the UTC day of the
 * timestamp. Anything further away is wrong and falls back to UTC.
 */
export function getSessionDate(session: Pick<TSessionStats, "timestamp" | "localDate">): string {
  const utcDate = toUtcDate(session.timestamp);

  if (!session.localDate) return utcDate;

  const distance = Math.abs(Date.parse(session.localDate) - Date.parse(utcDate));

  return distance <= DAY_MS ? session.localDate : utcDate;
}

function toUtcDate(timestamp: number): string {
  return new Date(timestamp).toISOString().slice(0, 10);
}
