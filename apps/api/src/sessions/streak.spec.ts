import { describe, expect, it } from "vitest";

import { buildStreak, extendStreak } from "./streak.js";

const STREAK = { current: 3, longest: 5, lastDate: "2026-02-28" };

describe("extendStreak", () => {
  it("does not change on the same day", () => {
    expect(extendStreak(STREAK, "2026-02-28")).toEqual(STREAK);
  });

  it("grows on the next day, across months too", () => {
    expect(extendStreak(STREAK, "2026-03-01")).toEqual({
      current: 4,
      longest: 5,
      lastDate: "2026-03-01",
    });
  });

  it("starts over after a skipped day and keeps the record", () => {
    expect(extendStreak(STREAK, "2026-03-02")).toEqual({
      current: 1,
      longest: 5,
      lastDate: "2026-03-02",
    });
  });

  it("raises the record", () => {
    const streak = { ...STREAK, longest: 3 };

    expect(extendStreak(streak, "2026-03-01")?.longest).toBe(4);
  });

  it("cannot answer for a day before the last one", () => {
    expect(extendStreak(STREAK, "2026-02-27")).toBeNull();
  });
});

describe("buildStreak", () => {
  it("returns null without days", () => {
    expect(buildStreak([])).toBeNull();
  });

  it("finds the last and the longest run in unsorted days with repeats", () => {
    const days = [
      "2026-01-09",
      "2026-01-01",
      "2026-01-03",
      "2026-01-02",
      "2026-01-08",
      "2026-01-09",
    ];

    expect(buildStreak(days)).toEqual({ current: 2, longest: 3, lastDate: "2026-01-09" });
  });
});
