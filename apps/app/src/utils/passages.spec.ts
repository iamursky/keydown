import { describe, expect, it } from "vitest";

import { getNextPart, splitCustomText, takePassage } from "./passages";

const PARTS = splitCustomText("One two. Three four five.\nif (x) {\n    run();\n}\n\n");

describe("splitCustomText", () => {
  it("cuts sentences and keeps line breaks and indents", () => {
    expect(PARTS).toEqual([
      { text: "One two.", separator: "\n" },
      { text: "Three four five.", separator: " " },
      { text: "if (x) {", separator: "\n" },
      { text: "    run();", separator: "\n" },
      { text: "}", separator: "\n" },
    ]);
  });

  it("replaces characters that a keyboard does not have", () => {
    expect(splitCustomText("\u201cIt\u2019s\u201d\u00a0\u2014 ok\u2026")[0].text).toBe(
      '"It\'s" - ok...',
    );
  });
});

describe("takePassage", () => {
  it("takes whole parts until there are enough words", () => {
    expect(takePassage(PARTS, 0, 3)).toEqual({
      text: "One two. Three four five.",
      start: 0,
      next: 2,
      ends: [
        { offset: 8, next: 1 },
        { offset: 25, next: 2 },
      ],
    });
  });

  it("starts without an indent and goes back to the beginning", () => {
    expect(takePassage(PARTS, 3, 4)).toMatchObject({
      text: "run();\n}\nOne two.",
      next: 1,
    });
    expect(takePassage(PARTS, 99, 1).text).toBe("One two.");
    expect(takePassage([], 0, 10).text).toBe("");
  });
});

describe("getNextPart", () => {
  it("counts only finished parts", () => {
    const passage = takePassage(PARTS, 0, 3);

    expect(getNextPart(passage, 7)).toBeNull();
    expect(getNextPart(passage, 12)).toBe(1);
    expect(getNextPart(passage, 25)).toBe(2);
  });
});
