import { describe, expect, it } from "vitest";

import { getSessionDate } from "./session-date.js";

const TIMESTAMP = Date.UTC(2026, 0, 15, 23, 30);

describe("getSessionDate", () => {
  it("uses the UTC day when the session has no local one", () => {
    expect(getSessionDate({ timestamp: TIMESTAMP })).toBe("2026-01-15");
  });

  it("prefers the day in the user's time zone", () => {
    expect(getSessionDate({ timestamp: TIMESTAMP, localDate: "2026-01-16" })).toBe("2026-01-16");
  });

  it("ignores a local day that no time zone can have", () => {
    expect(getSessionDate({ timestamp: TIMESTAMP, localDate: "2026-01-18" })).toBe("2026-01-15");
  });
});
