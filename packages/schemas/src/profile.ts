import { z } from "zod";

import {
  KeyboardLayoutSchema,
  KeyboardShapeSchema,
  LearningSchema,
  PracticeModeSchema,
} from "./learning.js";
import { BookIdSchema, CodeLanguageSchema, ReadingSchema } from "./reading.js";

export const StreakSchema = z.object({
  /** Days in a row up to `lastDate`. Over once a full day is skipped. */
  current: z.number(),
  longest: z.number(),
  /** The last day with a session, YYYY-MM-DD. */
  lastDate: z.string(),
});

export type TStreak = z.infer<typeof StreakSchema>;

/** What a typo does: the cursor moves on, or waits for the right key. */
export const ErrorModeSchema = z.enum(["continue", "stop"]);

export type TErrorMode = z.infer<typeof ErrorModeSchema>;

export const UserProfileSchema = z.object({
  uid: z.string(),
  email: z.email(),

  wpmGoal: z.number(),
  accuracyGoal: z.number(),
  wordFrequency: z.number(),
  wordsPerSession: z.number(),
  preferHighlightErrors: z.boolean(),
  errorMode: ErrorModeSchema.optional(),
  /* What the texts have besides lowercase words. */
  usePunctuation: z.boolean().optional(),
  useNumbers: z.boolean().optional(),
  useSymbols: z.boolean().optional(),

  practiceMode: PracticeModeSchema.optional(),
  keyboardLayout: KeyboardLayoutSchema.optional(),
  keyboardShape: KeyboardShapeSchema.optional(),
  showKeyboard: z.boolean().optional(),
  learning: LearningSchema.optional(),
  bookId: BookIdSchema.optional(),
  reading: ReadingSchema.optional(),
  codeLanguage: CodeLanguageSchema.optional(),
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
    errorMode: ErrorModeSchema,
    usePunctuation: z.boolean(),
    useNumbers: z.boolean(),
    useSymbols: z.boolean(),
    practiceMode: PracticeModeSchema,
    keyboardLayout: KeyboardLayoutSchema,
    keyboardShape: KeyboardShapeSchema,
    showKeyboard: z.boolean(),
    learning: LearningSchema,
    bookId: BookIdSchema,
    reading: ReadingSchema,
    codeLanguage: CodeLanguageSchema,
    showOnLeaderboard: z.boolean(),
  })
  .partial();

export type TUpdateProfile = z.infer<typeof UpdateProfileSchema>;
