import { describe, expect, it } from "vitest";

import { getTextChange } from "./getTextChange";

describe("getTextChange", () => {
  it("returns only the new character of a word being composed", () => {
    expect(getTextChange("ki", "kid")).toEqual({ erased: 0, added: "d" });
  });

  it("returns a whole swiped word", () => {
    expect(getTextChange("", "news ")).toEqual({ erased: 0, added: "news " });
  });

  it("counts deleted characters", () => {
    expect(getTextChange("kid", "k")).toEqual({ erased: 2, added: "" });
  });

  it("keeps only the space of an autocorrected word", () => {
    expect(getTextChange("teh", "the ")).toEqual({ erased: 0, added: " " });
  });
});
