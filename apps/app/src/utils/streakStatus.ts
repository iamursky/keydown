import type { TStreak } from "@/types/profile";

export interface IStreakStatus {
  /** Days in a row, or 0 when the streak is over. */
  current: number;
  longest: number;
  /** Whether today already counts. */
  isDoneToday: boolean;
}

/**
 * Returns the streak as of today. The saved one is only updated by sessions,
 * so it doesn't know yet that a day was skipped.
 */
export function getStreakStatus(
  streak: TStreak | undefined,
  today: string,
): IStreakStatus {
  if (!streak) return { current: 0, longest: 0, isDoneToday: false };

  const daysSince = Math.round(
    (Date.parse(today) - Date.parse(streak.lastDate)) / 86_400_000,
  );

  return {
    current: daysSince <= 1 ? streak.current : 0,
    longest: streak.longest,
    isDoneToday: daysSince <= 0,
  };
}
