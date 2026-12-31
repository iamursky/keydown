import type { IKeyStats } from "@/utils/TypingSession";
import type { TLayoutProgress, TLetterStats } from "@keydown/schemas";

import { WPM_WORD_LENGTH } from "@keydown/schemas";

import {
  LEARN_MAX_WPM,
  LEARN_MIN_ACCURACY,
  LEARN_MIN_ATTEMPTS,
  LEARN_MIN_WPM,
  LEARN_SPEED_SHARE,
  LEARN_START_LETTERS,
  LETTER_ORDER,
} from "@/constants/learning";

/* How much the newest session weighs against all the earlier ones. */
const NEW_SESSION_WEIGHT = 0.5;

export const START_PROGRESS: TLayoutProgress = {
  unlocked: LEARN_START_LETTERS,
  letters: {},
};

export function getUnlockedLetters({ unlocked }: TLayoutProgress): string[] {
  return Array.from(LETTER_ORDER.slice(0, unlocked));
}

/** The speed at which a letter counts as learned. */
export function getLearnWpm(wpmGoal: number): number {
  return Math.min(LEARN_MAX_WPM, Math.max(LEARN_MIN_WPM, wpmGoal * LEARN_SPEED_SHARE));
}

export function getLetterWpm({ ms }: TLetterStats): number {
  return ms > 0 ? 60_000 / ms / WPM_WORD_LENGTH : 0;
}

/** Returns how close the letter is to being learned, from 0 to 1. */
export function getLetterProgress(
  stats: TLetterStats | undefined,
  learnWpm: number,
): number {
  if (!stats) return 0;

  return Math.min(
    1,
    getLetterWpm(stats) / learnWpm,
    stats.accuracy / LEARN_MIN_ACCURACY,
    stats.attempts / LEARN_MIN_ATTEMPTS,
  );
}

/** Returns the open letter that needs practice most, or null when all are learned. */
export function getFocusLetter(
  progress: TLayoutProgress,
  learnWpm: number,
): string | null {
  let focus: string | null = null;
  let lowest = 1;

  /* From the newest letter: among equally weak ones it goes first. */
  for (const letter of getUnlockedLetters(progress).reverse()) {
    const letterProgress = getLetterProgress(progress.letters[letter], learnWpm);

    if (letterProgress < lowest) {
      lowest = letterProgress;
      focus = letter;
    }
  }

  return focus;
}

/** Adds a session to the progress and opens the next letter when it is time. */
export function updateProgress(
  progress: TLayoutProgress,
  session: ReadonlyMap<string, IKeyStats>,
  learnWpm: number,
): TLayoutProgress {
  const letters = { ...progress.letters };

  for (const [letter, stats] of session) {
    letters[letter] = mergeStats(letters[letter], stats);
  }

  const updated = { ...progress, letters };
  const isReady = getFocusLetter(updated, learnWpm) === null;

  return isReady && progress.unlocked < LETTER_ORDER.length
    ? { ...updated, unlocked: progress.unlocked + 1 }
    : updated;
}

function mergeStats(previous: TLetterStats | undefined, stats: IKeyStats): TLetterStats {
  const attempts = stats.hits + stats.errors;
  const accuracy = attempts > 0 ? stats.hits / attempts : 0;
  const ms = stats.timed > 0 ? stats.totalMs / stats.timed : (previous?.ms ?? 0);

  if (!previous) return { ms: Math.round(ms), accuracy: round(accuracy), attempts };

  /* A single key press must not undo what many sessions have shown. */
  const weight = NEW_SESSION_WEIGHT * Math.min(1, attempts / LEARN_MIN_ATTEMPTS);
  const mix = (old: number, next: number) => old * (1 - weight) + next * weight;

  return {
    ms: Math.round(previous.ms > 0 ? mix(previous.ms, ms) : ms),
    accuracy: round(mix(previous.accuracy, accuracy)),
    attempts: previous.attempts + attempts,
  };
}

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}
