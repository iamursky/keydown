import { z } from "zod";

/** The books to practice with. The texts are in apps/app/public/books. */
export const BookIdSchema = z.enum([
  "alice",
  "time-machine",
  "sherlock-holmes",
  "treasure-island",
  "jekyll-and-hyde",
  "pride-and-prejudice",
]);

export type TBookId = z.infer<typeof BookIdSchema>;

/** The sentence to go on with, for every started book. */
export const ReadingSchema = z.partialRecord(BookIdSchema, z.number().int().min(0));

export type TReading = z.infer<typeof ReadingSchema>;

export const CodeLanguageSchema = z.enum(["typescript", "python", "go", "rust", "java", "sql"]);

export type TCodeLanguage = z.infer<typeof CodeLanguageSchema>;
