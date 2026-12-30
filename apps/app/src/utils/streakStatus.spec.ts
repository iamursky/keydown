import { describe, expect, it } from "vitest";

import { getStreakStatus } from "./streakStatus";

const STREAK = { current: 3, longest: 7, lastDate: "2026-03-01" };

describe("getStreakStatus", () => {
  it("is empty without a streak", () => {
    expect(getStreakStatus(undefined, "2026-03-01")).toEqual({
      current: 0,
      longest: 0,
      isDoneToday: false,
    });
  });

  it("is done on the day of the last session", () => {
    expect(getStreakStatus(STREAK, "2026-03-01")).toEqual({
      current: 3,
      longest: 7,
      isDoneToday: true,
    });
  });

  it("is still alive on the next day", () => {
    expect(getStreakStatus(STREAK, "2026-03-02")).toEqual({
      current: 3,
      longest: 7,
      isDoneToday: false,
    });
  });

  it("is over after a skipped day, the record stays", () => {
    expect(getStreakStatus(STREAK, "2026-03-03")).toEqual({
      current: 0,
      longest: 7,
      isDoneToday: false,
    });
  });
});
