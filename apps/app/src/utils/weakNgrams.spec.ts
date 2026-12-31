import type { TDailyStats } from "@/types/stats";

import { describe, expect, it } from "vitest";

import { generateText } from "./generateText";
import { getSessionWeakNgrams, getSlowNgrams, getTargetNgrams } from "./weakNgrams";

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

describe("getTargetNgrams with slow n-grams", () => {
  it("targets slow pairs, but mistakes come first", () => {
    const slow = [{ ngram: "qu", ms: 300 }];

    expect(getTargetNgrams(errors({ th: 1 }), NO_HISTORY, slow)).toEqual(["th", "qu"]);
  });

  it("remembers slow pairs of past days", () => {
    const days = [{ date: "2026-01-30", ngrams: {}, slowNgrams: { qu: { count: 1 } } }];

    expect(getTargetNgrams(new Map(), { ...NO_HISTORY, days })).toEqual(["qu"]);
  });
});

describe("getSlowNgrams", () => {
  const usual = ["he", "in", "er", "an", "re", "on", "at", "en", "nd"];

  function timings(slow: Record<string, number>): Map<string, ITiming> {
    const all = { ...Object.fromEntries(usual.map((ngram) => [ngram, 100])), ...slow };

    return new Map(
      Object.entries(all).map(([ngram, ms]) => [ngram, { timed: 2, totalMs: ms * 2 }]),
    );
  }

  it("returns the pairs that take much longer than usual, slowest first", () => {
    expect(getSlowNgrams(timings({ qu: 200, xc: 300, st: 120 }))).toEqual([
      { ngram: "xc", ms: 300 },
      { ngram: "qu", ms: 200 },
    ]);
  });

  it("says nothing about a pair typed once or a very short session", () => {
    const once = timings({}).set("qu", { timed: 1, totalMs: 900 });

    expect(getSlowNgrams(once)).toEqual([]);
    expect(getSlowNgrams(new Map([["qu", { timed: 5, totalMs: 900 }]]))).toEqual([]);
  });
});

interface ITiming {
  timed: number;
  totalMs: number;
}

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
