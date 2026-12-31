import type { TDailyStats } from "@keydown/schemas";

import {
  LEADERBOARD_BASELINE_DAYS,
  LEADERBOARD_MIN_ACCURACY,
  LEADERBOARD_MIN_SESSIONS,
  toStandardWpm,
} from "@keydown/schemas";

const DAY_MS = 86_400_000;

/* Faster than the fastest typists in the world: not a real result. */
const MAX_WPM = 250;

export type TScoreDay = Pick<
  TDailyStats,
  "date" | "sessionCount" | "wpmSum" | "accuracySum" | "totalWords" | "correctKeystrokes"
>;

export interface IWeek {
  /** The first day of the weeks to improve on. */
  baselineStartDate: string;
  startDate: string;
  endDate: string;
}

export interface IScore {
  sessions: number;
  baselineSessions: number;
  wpm: number | null;
  accuracy: number | null;
  gain: number | null;
}

/** Returns the week, Monday to Sunday (UTC), of the timestamp. */
export function getWeek(timestamp: number): IWeek {
  const today = Math.floor(timestamp / DAY_MS) * DAY_MS;
  const daysSinceMonday = (new Date(today).getUTCDay() + 6) % 7;
  const start = today - daysSinceMonday * DAY_MS;

  return {
    baselineStartDate: toDate(start - LEADERBOARD_BASELINE_DAYS * DAY_MS),
    startDate: toDate(start),
    endDate: toDate(start + 6 * DAY_MS),
  };
}

/** Compares the speed of the week with the speed of the weeks before it. */
export function getScore(days: TScoreDay[], week: IWeek): IScore {
  const current = sumUp(
    days.filter((day) => day.date >= week.startDate && day.date <= week.endDate),
  );
  const baseline = sumUp(
    days.filter((day) => day.date >= week.baselineStartDate && day.date < week.startDate),
  );

  const hasEnoughSessions =
    current.sessions >= LEADERBOARD_MIN_SESSIONS && baseline.sessions >= LEADERBOARD_MIN_SESSIONS;

  return {
    sessions: current.sessions,
    baselineSessions: baseline.sessions,
    wpm: current.wpm,
    accuracy: current.accuracy,
    gain:
      hasEnoughSessions && current.wpm !== null && baseline.wpm !== null
        ? round(current.wpm - baseline.wpm)
        : null,
  };
}

/** Only users who got faster, accurately and at a possible speed, are ranked. */
export function isRanked(
  score: IScore,
): score is IScore & { wpm: number; accuracy: number; gain: number } {
  return (
    score.gain !== null &&
    score.gain > 0 &&
    score.accuracy !== null &&
    score.accuracy >= LEADERBOARD_MIN_ACCURACY &&
    score.wpm !== null &&
    score.wpm <= MAX_WPM
  );
}

interface ITotals {
  sessions: number;
  wpm: number | null;
  accuracy: number | null;
}

function sumUp(days: TScoreDay[]): ITotals {
  let sessions = 0;
  let wpmSum = 0;
  let accuracySum = 0;

  for (const day of days) {
    sessions += day.sessionCount;
    wpmSum += toStandardWpm(day.wpmSum, day);
    accuracySum += day.accuracySum;
  }

  if (sessions === 0) return { sessions, wpm: null, accuracy: null };

  return { sessions, wpm: round(wpmSum / sessions), accuracy: round(accuracySum / sessions) };
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

function toDate(timestamp: number): string {
  return new Date(timestamp).toISOString().slice(0, 10);
}
