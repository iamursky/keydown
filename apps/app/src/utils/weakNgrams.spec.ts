import type { TDailyStats } from "@/types/stats";

import { describe, expect, it } from "vitest";

import { generateText } from "./generateText";
import { getSessionWeakNgrams, getTargetNgrams } from "./weakNgrams";

const NOW = Date.UTC(2026, 0, 31);
const NO_HISTORY = { days: [], sessions: [], now: NOW };

function errors(counts: Record<string, number>): Map<string, { errors: number }> {
  return new Map(Object.entries(counts).map(([ngram, n]) => [ngram, { errors: n }]));
}

describe("getSessionWeakNgrams", () => {
  it("returns the worst n-grams, not the first ones", () => {
    const stats = errors({
      a1: 1,
      a2: 1,
      a3: 1,
      a4: 1,
      a5: 1,
      a6: 1,
      a7: 1,
      a8: 1,
      th: 5,
    });

    const result = getSessionWeakNgrams(stats);

    expect(result[0]).toBe("th");
    expect(result).toHaveLength(8);
  });

  it("skips n-grams without errors", () => {
    expect(getSessionWeakNgrams(errors({ th: 0, ou: 1 }))).toEqual(["ou"]);
  });
});

describe("getTargetNgrams", () => {
  it("returns nothing without errors and history", () => {
    expect(getTargetNgrams(new Map(), NO_HISTORY)).toEqual([]);
  });

  it("uses saved days before any error in the session", () => {
    const days = [{ date: "2026-01-30", ngrams: { th: { count: 1 }, ou: { count: 4 } } }];

    expect(getTargetNgrams(new Map(), { ...NO_HISTORY, days })).toEqual(["ou", "th"]);
  });

  it("uses local sessions of guests", () => {
    const sessions = [{ timestamp: NOW, ngrams: [{ ngram: "qu" }] }];

    expect(getTargetNgrams(new Map(), { ...NO_HISTORY, sessions })).toEqual(["qu"]);
  });

  it("prefers recent mistakes over old ones", () => {
    const days: Pick<TDailyStats, "date" | "ngrams">[] = [
      { date: "2026-01-03", ngrams: { old: { count: 5 } } },
      { date: "2026-01-31", ngrams: { new: { count: 1 } } },
    ];

    expect(getTargetNgrams(new Map(), { ...NO_HISTORY, days })).toEqual(["new", "old"]);
  });

  it("lets repeated errors in the session outweigh history", () => {
    const days = [{ date: "2026-01-31", ngrams: { th: { count: 50 } } }];

    expect(getTargetNgrams(errors({ ou: 4 }), { ...NO_HISTORY, days })).toEqual([
      "ou",
      "th",
    ]);
  });
});

describe("generateText", () => {
  it("fills most of the default text with words that contain weak n-grams", () => {
    const ngrams = ["th", "ou", "st", "tr"];

    const words = generateText({ wordFrequency: 1, wordsPerSession: 20, ngrams }).split(
      " ",
    );
    const targeted = words.filter((word) => ngrams.some((ngram) => word.includes(ngram)));

    expect(words).toHaveLength(20);
    expect(targeted.length).toBeGreaterThanOrEqual(12);
  });
});
