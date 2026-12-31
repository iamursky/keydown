import { describe, expect, it } from "vitest";

import { LEARN_START_LETTERS, LETTER_ORDER } from "@/constants/learning";

import { generateLearningText } from "./generateLearningText";

describe("generateLearningText", () => {
  it("uses only the open letters, for every step of the alphabet", () => {
    for (let open = LEARN_START_LETTERS; open <= LETTER_ORDER.length; open++) {
      const letters = Array.from(LETTER_ORDER.slice(0, open));
      const focusLetter = letters[open - 1];

      const words = generateLearningText({ numberOfWords: 50, letters, focusLetter });
      const focused = words.filter((word) => word.includes(focusLetter));

      expect(words).toHaveLength(50);
      expect(Array.from(words.join("")).every((c) => letters.includes(c))).toBe(true);
      expect(focused.length).toBeGreaterThanOrEqual(10);
    }
  });
});
