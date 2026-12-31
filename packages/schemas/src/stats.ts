import { z } from "zod";

export const SessionStatsSchema = z.object({
  id: z.string(),
  timestamp: z.number(),
  /* The calendar day of the session in the user's time zone. Older sessions
   * don't have it and count towards the UTC day of the timestamp. */
  localDate: z.iso.date().optional(),
  totalWords: z.number(),
  totalKeystrokes: z.number(),
  correctKeystrokes: z.number(),
  wpm: z.number(),
  accuracy: z.number(),
  duration: z.number(),
  ngrams: z.array(z.object({ ngram: z.string().min(1).max(16) })),
  /* Typed correctly but much slower than the rest. Older sessions don't have it. */
  slowNgrams: z
    .array(z.object({ ngram: z.string().min(1).max(16), ms: z.number().min(0) }))
    .max(16)
    .optional(),
  wpmChartSnapshots: z.array(
    z.object({
      second: z.number(),
      wpm: z.number(),
    }),
  ),
  errorChartSnapshots: z.array(
    z.object({
      second: z.number(),
      word: z.string(),
      ngram: z.string(),
    }),
  ),
  sharedShortId: z.string().optional(),
});

export type TSessionStats = z.infer<typeof SessionStatsSchema>;

export const DailyStatsSchema = z.object({
  id: z.string(),
  date: z.string(),
  sessionCount: z.number(),
  totalWords: z.number(),
  totalKeystrokes: z.number(),
  correctKeystrokes: z.number(),
  wpmSum: z.number(),
  accuracySum: z.number(),
  durationSum: z.number(),
  /* Days whose sessions were all error-free have no ngrams field in
   * Firestore — default it so an export/import round-trip validates. */
  ngrams: z.record(z.string().min(1).max(16), z.object({ count: z.number() })).default({}),
  slowNgrams: z.record(z.string().min(1).max(16), z.object({ count: z.number() })).optional(),
});

export type TDailyStats = z.infer<typeof DailyStatsSchema>;

export const NgramEntrySchema = z.object({
  count: z.number(),
});

export type TNgramEntry = z.infer<typeof NgramEntrySchema>;

export const DateRangeQuerySchema = z.object({
  startDate: z.string().min(1),
  endDate: z.string().min(1),
});

export type TDateRangeQuery = z.infer<typeof DateRangeQuerySchema>;
