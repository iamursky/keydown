import { z } from "zod";

export const UserProfileSchema = z.object({
  uid: z.string(),
  email: z.email(),

  wpmGoal: z.number(),
  accuracyGoal: z.number(),
  wordFrequency: z.number(),
  wordsPerSession: z.number(),
  preferHighlightErrors: z.boolean(),

  totalSessions: z.number(),
  totalWords: z.number(),
  avgWpm: z.number(),
  avgAccuracy: z.number(),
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
  })
  .partial();

export type TUpdateProfile = z.infer<typeof UpdateProfileSchema>;
