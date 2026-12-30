import { z } from "zod";

export const StreakSchema = z.object({
  /** Days in a row up to `lastDate`. Over once a full day is skipped. */
  current: z.number(),
  longest: z.number(),
  /** The last day with a session, YYYY-MM-DD. */
  lastDate: z.string(),
});

export type TStreak = z.infer<typeof StreakSchema>;

export const UserProfileSchema = z.object({
  uid: z.string(),
  email: z.email(),

  wpmGoal: z.number(),
  accuracyGoal: z.number(),
  wordFrequency: z.number(),
  wordsPerSession: z.number(),
  preferHighlightErrors: z.boolean(),
  /* Off until the user joins: the leaderboard is public. */
  showOnLeaderboard: z.boolean().optional(),

  totalSessions: z.number(),
  totalWords: z.number(),
  avgWpm: z.number(),
  avgAccuracy: z.number(),

  /* Missing until the first session recorded since streaks exist. */
  streak: StreakSchema.optional(),
});

export type TUserProfile = z.infer<typeof UserProfileSchema>;

/**
 * Client-editable subset of the profile. Aggregates (totalSessions, avgWpm,
 * …) are owned by the stats pipeline and must never be PATCHable directly.
 */
export const UpdateProfileSchema = z
  .object({
    wpmGoal: z.number().min(1),
    accuracyGoal: z.number().min(1).max(100),
    wordFrequency: z.number().min(0).max(1),
    wordsPerSession: z.number().min(1),
    preferHighlightErrors: z.boolean(),
    showOnLeaderboard: z.boolean(),
  })
  .partial();

export type TUpdateProfile = z.infer<typeof UpdateProfileSchema>;
