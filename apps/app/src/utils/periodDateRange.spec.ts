import { describe, expect, it } from "vitest";

import { periodDateRange } from "./periodDateRange";

describe("periodDateRange", () => {
  it("includes today", () => {
    expect(periodDateRange("week", "2026-03-03")).toEqual(["2026-02-25", "2026-03-03"]);
  });
});
