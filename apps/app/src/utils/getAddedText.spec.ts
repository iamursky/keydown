import { describe, expect, it } from "vitest";

import { getAddedText } from "./getAddedText";

describe("getAddedText", () => {
  it("returns only the new character of a word being composed", () => {
    expect(getAddedText("ki", "kid")).toBe("d");
  });

  it("returns a whole swiped word", () => {
    expect(getAddedText("", "news ")).toBe("news ");
  });

  it("ignores deletions", () => {
    expect(getAddedText("kid", "ki")).toBe("");
  });

  it("keeps only the space of an autocorrected word", () => {
    expect(getAddedText("teh", "the ")).toBe(" ");
  });
});
