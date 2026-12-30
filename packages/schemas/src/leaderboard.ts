/** Sessions needed both this week and in the weeks before it to be ranked. */
export const LEADERBOARD_MIN_SESSIONS = 5;

/** The average accuracy of the week has to be at least this high, in percent. */
export const LEADERBOARD_MIN_ACCURACY = 90;

/** Days before the week that make up the speed to improve on. */
export const LEADERBOARD_BASELINE_DAYS = 28;

export interface ILeaderboardEntry {
  rank: number;
  /** Null when the user has not set a name. */
  displayName: string | null;
  /** Average WPM of the week minus the average of the weeks before it. */
  gain: number;
  wpm: number;
  sessions: number;
}

export interface ILeaderboardResponse {
  /** Monday and Sunday of the current week (UTC), YYYY-MM-DD. */
  startDate: string;
  endDate: string;
  entries: ILeaderboardEntry[];
}

/** The user's own numbers, also when they are not on the leaderboard. */
export interface ILeaderboardMeResponse {
  /** Null when not on the leaderboard. */
  rank: number | null;
  sessions: number;
  baselineSessions: number;
  /** Null until there are enough sessions to compare. */
  gain: number | null;
  /** Null without sessions this week. */
  accuracy: number | null;
}
