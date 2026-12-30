import type { ILeaderboardMeResponse } from "@keydown/schemas";

import {
  LEADERBOARD_BASELINE_DAYS,
  LEADERBOARD_MIN_ACCURACY,
  LEADERBOARD_MIN_SESSIONS,
} from "@keydown/schemas";

/** Tells the user their place, or what is missing to get one. */
export function getLeaderboardHint(me: ILeaderboardMeResponse): string {
  const { rank, sessions, baselineSessions, gain, accuracy } = me;

  if (rank !== null) return `You are number ${rank} this week.`;

  if (baselineSessions < LEADERBOARD_MIN_SESSIONS) {
    return `We need your usual speed first: at least ${LEADERBOARD_MIN_SESSIONS} sessions in the ${LEADERBOARD_BASELINE_DAYS} days before this week. You have ${baselineSessions}. Sessions of this week count towards the next one.`;
  }

  if (sessions < LEADERBOARD_MIN_SESSIONS) {
    return `Sessions left this week to get a place: ${LEADERBOARD_MIN_SESSIONS - sessions}.`;
  }

  if (accuracy !== null && accuracy < LEADERBOARD_MIN_ACCURACY) {
    return `Your accuracy this week is ${accuracy}%. You need at least ${LEADERBOARD_MIN_ACCURACY}%.`;
  }

  if (gain !== null && gain <= 0) {
    return "This week you are not faster than your usual speed yet. Keep going.";
  }

  return "Your place shows up after your next session.";
}
