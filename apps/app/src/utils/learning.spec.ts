import type { IKeyStats } from "./TypingSession";

import { describe, expect, it } from "vitest";

import { LETTER_ORDER } from "@/constants/learning";

import {
  getFocusLetter,
  getLetterProgress,
  START_PROGRESS,
  updateProgress,
} from "./learning";

const LEARN_WPM = 30;
const FAST_MS = 300;
const SLOW_MS = 900;

function makeSession(letters: string, ms = FAST_MS, errors = 0): Map<string, IKeyStats> {
  return new Map(
    Array.from(letters, (letter) => [
      letter,
      { hits: 12, errors, timed: 12, totalMs: 12 * ms },
    ]),
  );
}

describe("updateProgress", () => {
  it("opens the next letter once all open ones are fast and accurate", () => {
    const next = updateProgress(START_PROGRESS, makeSession("etaoin"), LEARN_WPM);

    expect(next.unlocked).toBe(7);
    expect(getFocusLetter(next, LEARN_WPM)).toBe("s");
  });

  it("waits for slow and inaccurate letters", () => {
    const slow = new Map([...makeSession("etaoi"), ...makeSession("n", SLOW_MS)]);
    const wrong = new Map([...makeSession("etaoi"), ...makeSession("n", FAST_MS, 6)]);

    expect(updateProgress(START_PROGRESS, slow, LEARN_WPM).unlocked).toBe(6);
    expect(updateProgress(START_PROGRESS, wrong, LEARN_WPM).unlocked).toBe(6);
    expect(
      getFocusLetter(updateProgress(START_PROGRESS, slow, LEARN_WPM), LEARN_WPM),
    ).toBe("n");
  });

  it("does not let one bad key press undo the progress", () => {
    const learned = updateProgress(START_PROGRESS, makeSession("etaoin"), LEARN_WPM);
    const slip = new Map([["e", { hits: 0, errors: 1, timed: 0, totalMs: 0 }]]);

    const { letters } = updateProgress(learned, slip, LEARN_WPM);

    expect(getLetterProgress(letters.e, LEARN_WPM)).toBe(1);
  });

  it("stops at the end of the alphabet", () => {
    const all = { ...START_PROGRESS, unlocked: 26 };

    expect(updateProgress(all, makeSession(LETTER_ORDER), LEARN_WPM).unlocked).toBe(26);
  });
});
