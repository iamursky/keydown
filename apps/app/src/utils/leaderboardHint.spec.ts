import { describe, expect, it } from "vitest";

import { getLeaderboardHint } from "./leaderboardHint";

const ME = { rank: null, sessions: 6, baselineSessions: 9, gain: 4, accuracy: 96 };

describe("getLeaderboardHint", () => {
  it("shows the place", () => {
    expect(getLeaderboardHint({ ...ME, rank: 2 })).toContain("number 2");
  });

  it("names the first missing condition", () => {
    expect(getLeaderboardHint({ ...ME, baselineSessions: 3 })).toContain("You have 3.");
    expect(getLeaderboardHint({ ...ME, sessions: 3 })).toContain(": 2.");
    expect(getLeaderboardHint({ ...ME, accuracy: 80 })).toContain("80%");
    expect(getLeaderboardHint({ ...ME, gain: -1 })).toContain("not faster");
  });
});
