export const queryKeys = {
  authUser: () => ["authUser"] as const,
  userProfile: () => ["userProfile"] as const,
  allDailyStats: () => ["dailyStats"] as const,
  dailyStats: (startDate: string, endDate: string) =>
    ["dailyStats", startDate, endDate] as const,
  sessionsByDateRange: (startDate: string, endDate: string) =>
    ["sessionsByDateRange", startDate, endDate] as const,
  /* The user's own numbers are nested, so both are invalidated together. */
  leaderboard: () => ["leaderboard"] as const,
  leaderboardMe: () => ["leaderboard", "me"] as const,
  session: (sessionId: string) => ["session", sessionId] as const,
  book: (bookId: string) => ["book", bookId] as const,
  zsaLayout: (geometry: string, layoutId: string, revisionId: string) =>
    ["zsaLayout", geometry, layoutId, revisionId] as const,
  sharedSession: (shortId: string) => ["sharedSession", shortId] as const,
};
