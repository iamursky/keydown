export const queryKeys = {
  authUser: () => ["authUser"] as const,
  userProfile: () => ["userProfile"] as const,
  allDailyStats: () => ["dailyStats"] as const,
  dailyStats: (startDate: string, endDate: string) =>
    ["dailyStats", startDate, endDate] as const,
  sessionsByDateRange: (startDate: string, endDate: string) =>
    ["sessionsByDateRange", startDate, endDate] as const,
  session: (sessionId: string) => ["session", sessionId] as const,
  sharedSession: (shortId: string) => ["sharedSession", shortId] as const,
};
