import type { TScoreDay } from "./leaderboard-score.js";

import { describe, expect, it } from "vitest";

import { getScore, getWeek, isRanked } from "./leaderboard-score.js";

const WEEK = {
  baselineStartDate: "2026-11-30",
  startDate: "2026-12-28",
  endDate: "2027-01-03",
};

function makeDay(date: string, wpm: number, sessionCount = 5, accuracy = 95): TScoreDay {
  return {
    date,
    sessionCount,
    wpmSum: wpm * sessionCount,
    accuracySum: accuracy * sessionCount,
    totalWords: 20 * sessionCount,
    correctKeystrokes: 100 * sessionCount,
  };
}

describe("getWeek", () => {
  it("goes from Monday to Sunday, across the year", () => {
    expect(getWeek(Date.UTC(2026, 11, 30, 15))).toEqual(WEEK);
  });

  it("keeps both ends in the same week", () => {
    expect(getWeek(Date.UTC(2026, 11, 28))).toEqual(WEEK);
    expect(getWeek(Date.UTC(2027, 0, 3, 23, 59))).toEqual(WEEK);
  });
});

describe("getScore", () => {
  it("compares the week with the weeks before it", () => {
    const days = [
      makeDay("2026-11-29", 200),
      makeDay("2026-12-01", 40),
      makeDay("2026-12-20", 50),
      makeDay("2026-12-28", 50),
      makeDay("2026-12-30", 54),
    ];

    expect(getScore(days, WEEK)).toEqual({
      sessions: 10,
      baselineSessions: 10,
      wpm: 52,
      accuracy: 95,
      gain: 7,
    });
  });

  it("converts speeds saved before WPM counted five characters as a word", () => {
    const long = { totalWords: 100, correctKeystrokes: 600 };
    const days = [
      { ...makeDay("2026-12-01", 50), ...long },
      { ...makeDay("2026-12-31", 60), ...long },
    ];

    expect(getScore(days, WEEK)).toMatchObject({ wpm: 60, gain: 0 });
  });

  it("has no gain without enough sessions on either side", () => {
    const few = [makeDay("2026-12-01", 40, 4), makeDay("2026-12-30", 60)];
    const none = [makeDay("2026-12-01", 40), makeDay("2026-12-30", 60, 4)];

    expect(getScore(few, WEEK).gain).toBeNull();
    expect(getScore(none, WEEK).gain).toBeNull();
    expect(getScore([], WEEK)).toMatchObject({ sessions: 0, wpm: null, accuracy: null });
  });
});

describe("isRanked", () => {
  const score = { sessions: 5, baselineSessions: 5, wpm: 60, accuracy: 95, gain: 3 };

  it("ranks a user who got faster", () => {
    expect(isRanked(score)).toBe(true);
  });

  it("skips slower, inaccurate and impossible results", () => {
    expect(isRanked({ ...score, gain: 0 })).toBe(false);
    expect(isRanked({ ...score, gain: null })).toBe(false);
    expect(isRanked({ ...score, accuracy: 89.9 })).toBe(false);
    expect(isRanked({ ...score, wpm: 400 })).toBe(false);
  });
});
