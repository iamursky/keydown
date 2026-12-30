import type { TStreak } from "@keydown/schemas";

const DAY_MS = 86_400_000;

/**
 * Adds a day to the streak. Returns null when the streak alone is not enough
 * to answer, because the day is before the last known one (a session synced
 * late), and the streak has to be rebuilt from the whole history.
 */
export function extendStreak(streak: TStreak, date: string): TStreak | null {
  const gap = getDaysBetween(streak.lastDate, date);

  if (gap < 0) return null;

  if (gap === 0) return streak;

  const current = gap === 1 ? streak.current + 1 : 1;

  return { current, longest: Math.max(streak.longest, current), lastDate: date };
}

/** Builds the streak from all days with a session, in any order. */
export function buildStreak(dates: string[]): TStreak | null {
  const [first, ...rest] = [...new Set(dates)].sort();

  if (first === undefined) return null;

  return rest.reduce<TStreak>((streak, date) => extendStreak(streak, date) ?? streak, {
    current: 1,
    longest: 1,
    lastDate: first,
  });
}

function getDaysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);
}
