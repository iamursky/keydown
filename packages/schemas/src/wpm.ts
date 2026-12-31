/** The standard length of a word: five characters, spaces included. */
export const WPM_WORD_LENGTH = 5;

/* Before this day WPM counted real words of any length, which other trainers
 * don't do. Stored results stay as they are and are converted when read. */
const STANDARD_WPM_SINCE = "2026-12-31";

export interface IWpmSource {
  /** The day of the result, YYYY-MM-DD. */
  date: string;
  totalWords: number;
  correctKeystrokes: number;
}

/** Returns the speed in words of five characters. */
export function getWpm(characters: number, seconds: number): number {
  if (seconds <= 0) return 0;

  return characters / WPM_WORD_LENGTH / (seconds / 60);
}

/** Converts a stored WPM, or a sum of them, to words of five characters. */
export function toStandardWpm(wpm: number, source: IWpmSource): number {
  if (source.date >= STANDARD_WPM_SINCE || source.totalWords <= 0) return wpm;

  return wpm * (source.correctKeystrokes / source.totalWords / WPM_WORD_LENGTH);
}
