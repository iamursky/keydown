import { z } from "zod";

export const KeyboardLayoutSchema = z.enum([
  "qwerty",
  "colemak",
  "colemak-dh",
  "dvorak",
  "workman",
]);

export type TKeyboardLayout = z.infer<typeof KeyboardLayoutSchema>;

/**
 * The keyboard on the screen: rows shifted like on a laptop, two halves of columns,
 * or a real model.
 */
export const KeyboardShapeSchema = z.enum([
  "standard",
  "split",
  "moonlander",
  "voyager",
  "ergodox-ez",
  "planck-ez",
]);

export type TKeyboardShape = z.infer<typeof KeyboardShapeSchema>;

/**
 * "words" practices everything, "learn" opens the letters one by one. The others
 * have ready texts: books, code and "custom", the text of the user.
 */
export const PracticeModeSchema = z.enum(["words", "learn", "books", "code", "custom"]);

export type TPracticeMode = z.infer<typeof PracticeModeSchema>;

export const LetterStatsSchema = z.object({
  /** The usual time to find the key, in milliseconds. */
  ms: z.number().min(0),
  /** Right on the first try, from 0 to 1. */
  accuracy: z.number().min(0).max(1),
  attempts: z.number().min(0),
});

export type TLetterStats = z.infer<typeof LetterStatsSchema>;

export const LayoutProgressSchema = z.object({
  /** How many letters are open. */
  unlocked: z.number().int().min(1).max(26),
  letters: z.record(z.string().regex(/^[a-z]$/), LetterStatsSchema),
});

export type TLayoutProgress = z.infer<typeof LayoutProgressSchema>;

/** Every layout is learned from the start. */
export const LearningSchema = z.partialRecord(KeyboardLayoutSchema, LayoutProgressSchema);

export type TLearning = z.infer<typeof LearningSchema>;
