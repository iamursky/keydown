import type { ISlowNgram } from "@/utils/weakNgrams";

import { getWpm } from "@keydown/schemas";

import { TRAIN_MAX_PAUSE_MS, TRAIN_NGRAM_MAX } from "@/constants/train";
import { getSessionWeakNgrams, getSlowNgrams } from "@/utils/weakNgrams";

/**
 * How a typed character ended up: right, wrong, or wrong first and then corrected.
 * An indent is skipped: the cursor jumps over it, as in a code editor.
 */
export type TCharMark = "correct" | "error" | "fixed" | "skipped";

export interface INgramStats {
  errors: number;
  timed: number;
  totalMs: number;
}

export interface IKeyStats {
  /** Right on the first try. */
  hits: number;
  errors: number;
  timed: number;
  totalMs: number;
}

export interface IWpmSnapshot {
  second: number;
  wpm: number;
}

export interface IErrorSnapshot {
  second: number;
  word: string;
  ngram: string;
}

export interface INgram {
  ngram: string;
}

/** Everything the page needs to draw the text. */
export interface ITypingView {
  text: string;
  /** One mark per typed character: its length is the cursor position. */
  marks: readonly TCharMark[];
  /** The cursor waits for the right key after a typo. */
  isBlocked: boolean;
  isStarted: boolean;
  totalWords: number;
}

export interface ITypingResult {
  wpm: number;
  accuracy: number;
  duration: number;
  totalWords: number;
  totalKeystrokes: number;
  correctKeystrokes: number;
  ngrams: INgram[];
  slowNgrams: ISlowNgram[];
  wpmChartSnapshots: IWpmSnapshot[];
  errorChartSnapshots: IErrorSnapshot[];
}

interface ITypingSessionOptions {
  text: string;
  stopOnError: boolean;
  /** Called when the text is over and the user goes on typing. */
  getNextText: (session: TypingSession) => string;
}

/**
 * One practice session: takes keys with the time they were pressed and keeps
 * the score. Has no timers and knows nothing about React.
 */
export class TypingSession {
  readonly ngramStats = new Map<string, INgramStats>();
  /** The letters, whatever their case. */
  readonly keyStats = new Map<string, IKeyStats>();
  readonly typedWords = new Set<string>();

  private readonly stopOnError: boolean;
  private readonly getNextText: (session: TypingSession) => string;

  private text: string;
  private marks: TCharMark[] = [];
  private mistypedIndices = new Set<number>();
  private isBlocked = false;

  private lastKeyTime: number | null = null;
  private activeMs = 0;

  private finishedWords = 0;
  private finishedChars = 0;
  private totalKeystrokes = 0;
  private correctKeystrokes = 0;

  private wpmSnapshots: IWpmSnapshot[] = [];
  private errorSnapshots: IErrorSnapshot[] = [];

  /* The last correct letters of the word, and when the last one was typed. */
  private letters: string[] = [];
  private lastLetterTime: number | null = null;

  constructor({ text, stopOnError, getNextText }: ITypingSessionOptions) {
    this.text = text;
    this.stopOnError = stopOnError;
    this.getNextText = getNextText;
  }

  type(char: string, now: number): void {
    const index = this.marks.length;
    const expected = this.text[index];

    if (expected === undefined) return;

    /* The first right key starts the clock. Anything before it is not typing. */
    if (this.lastKeyTime === null && char !== expected) return;

    const gap = this.lastKeyTime === null ? null : now - this.lastKeyTime;

    this.advanceClock(now);

    /* A letter instead of a space or Enter changes nothing: after a skipped
     * letter they bring the user back in step with the text. */
    if (isSpace(expected) && char !== expected) return;

    this.totalKeystrokes += 1;

    if (!this.mistypedIndices.has(index)) this.recordKey(expected, char, gap);

    if (char === expected) this.typeCorrect(char, index, now);
    else this.typeError(expected, index);

    if (this.marks.length === this.text.length) this.finishText();
  }

  /** Takes back the last character. */
  erase(now: number): void {
    if (this.lastKeyTime === null) return;

    this.advanceClock(now);
    this.isBlocked = false;
    while (this.marks.at(-1) === "skipped") this.marks.pop();
    this.marks.pop();
    this.resetLetters();
  }

  /** Takes back the last word, or what is typed of the current one. */
  eraseWord(now: number): void {
    if (this.marks.length === 0) return;

    const wordEnd = this.text.slice(0, this.marks.length).trimEnd().length;
    const wordStart = this.getWordStart(wordEnd);

    while (this.marks.length > wordStart) this.erase(now);
  }

  /** Adds a point to the speed chart. Call it about once a second. */
  tick(now: number): void {
    if (this.lastKeyTime === null) return;

    const seconds = (this.activeMs + this.getActiveGap(now)) / 1000;
    const second = Math.floor(seconds);
    const lastSecond = this.wpmSnapshots.at(-1)?.second ?? 0;

    if (second <= lastSecond) return;

    const wpm = Math.round(getWpm(this.countCorrectChars(), seconds));
    this.wpmSnapshots.push({ second, wpm });
  }

  getView(): ITypingView {
    return {
      text: this.text,
      marks: [...this.marks],
      isBlocked: this.isBlocked,
      isStarted: this.lastKeyTime !== null,
      totalWords: this.countWords(),
    };
  }

  getSlowNgrams(): ISlowNgram[] {
    return getSlowNgrams(this.ngramStats);
  }

  getResult(): ITypingResult {
    const seconds = this.activeMs / 1000;

    return {
      wpm: round(getWpm(this.countCorrectChars(), seconds)),
      accuracy:
        this.totalKeystrokes > 0
          ? (this.correctKeystrokes / this.totalKeystrokes) * 100
          : 100,
      duration: round(seconds),
      totalWords: this.countWords(),
      totalKeystrokes: this.totalKeystrokes,
      correctKeystrokes: this.correctKeystrokes,
      ngrams: getSessionWeakNgrams(this.ngramStats).map((ngram) => ({ ngram })),
      slowNgrams: this.getSlowNgrams(),
      wpmChartSnapshots: [...this.wpmSnapshots],
      errorChartSnapshots: [...this.errorSnapshots],
    };
  }

  private typeCorrect(char: string, index: number, now: number): void {
    this.correctKeystrokes += 1;
    this.isBlocked = false;
    this.marks.push(this.mistypedIndices.has(index) ? "fixed" : "correct");
    this.recordLetter(char, now);

    if (char === "\n") this.skipIndent();
  }

  private skipIndent(): void {
    while (this.text[this.marks.length] === " ") this.marks.push("skipped");
  }

  private typeError(expected: string, index: number): void {
    this.mistypedIndices.add(index);
    this.errorSnapshots.push({
      second: Math.floor(this.activeMs / 1000),
      word: this.getWordAt(index),
      ngram: this.recordMistake(expected) ?? "",
    });

    if (this.stopOnError) this.isBlocked = true;
    else this.marks.push("error");
  }

  private finishText(): void {
    this.finishedWords = this.countWords();
    this.finishedChars = this.countCorrectChars();

    for (const word of this.text.split(/\s+/)) this.typedWords.add(word);

    this.marks = [];
    this.mistypedIndices = new Set();
    this.resetLetters();
    this.text = this.getNextText(this);
  }

  //#region Clock
  private advanceClock(now: number): void {
    this.activeMs += this.getActiveGap(now);
    this.lastKeyTime = now;
  }

  private getActiveGap(now: number): number {
    if (this.lastKeyTime === null) return 0;

    return Math.min(Math.max(0, now - this.lastKeyTime), TRAIN_MAX_PAUSE_MS);
  }
  //#endregion

  //#region Counters
  private countCorrectChars(): number {
    return (
      this.finishedChars +
      this.marks.filter((mark) => mark === "correct" || mark === "fixed").length
    );
  }

  private countWords(): number {
    const typed = this.text.slice(0, this.marks.length);
    const wordsWithSpace = typed.match(/\S+(?=\s)/g)?.length ?? 0;
    const isLastWordTyped = typed.length > 0 && typed.length === this.text.length;

    return this.finishedWords + wordsWithSpace + (isLastWordTyped ? 1 : 0);
  }

  private getWordAt(index: number): string {
    return this.text.slice(this.getWordStart(index)).split(/\s/, 1)[0];
  }

  /** Returns where the word starts that has a character before the index. */
  private getWordStart(index: number): number {
    return this.text.slice(0, index).search(/\S*$/);
  }
  //#endregion

  //#region Keys and n-grams
  private recordKey(expected: string, char: string, gap: number | null): void {
    if (!isLetter(expected)) return;

    const letter = expected.toLowerCase();
    const stats = this.keyStats.get(letter) ?? {
      hits: 0,
      errors: 0,
      timed: 0,
      totalMs: 0,
    };

    this.keyStats.set(letter, stats);

    if (char !== expected) {
      stats.errors += 1;
      return;
    }

    stats.hits += 1;

    if (gap !== null && gap < TRAIN_MAX_PAUSE_MS) {
      stats.timed += 1;
      stats.totalMs += gap;
    }
  }

  private recordLetter(char: string, now: number): void {
    if (!isLetter(char)) return this.resetLetters();

    const gap = this.lastLetterTime === null ? null : now - this.lastLetterTime;

    if (gap !== null && gap < TRAIN_MAX_PAUSE_MS) {
      for (const ngram of this.getNgramsEndingWith(char)) {
        const stats = this.getNgramStats(ngram);
        stats.timed += 1;
        stats.totalMs += gap;
      }
    }

    this.lastLetterTime = now;
    this.letters = [...this.letters, char.toLowerCase()].slice(-(TRAIN_NGRAM_MAX - 1));
  }

  /**
   * Returns the longest n-gram that the mistake belongs to. A digit or a symbol
   * stands for itself: what matters is the key, not the letters before it.
   */
  private recordMistake(expected: string): string | undefined {
    const ngrams = isLetter(expected) ? this.getNgramsEndingWith(expected) : [expected];

    for (const ngram of ngrams) this.getNgramStats(ngram).errors += 1;

    this.resetLetters();

    return ngrams.at(-1);
  }

  private getNgramsEndingWith(char: string): string[] {
    return this.letters.map(
      (_, i) => this.letters.slice(-(i + 1)).join("") + char.toLowerCase(),
    );
  }

  private getNgramStats(ngram: string): INgramStats {
    const stats = this.ngramStats.get(ngram) ?? { errors: 0, timed: 0, totalMs: 0 };
    this.ngramStats.set(ngram, stats);

    return stats;
  }

  private resetLetters(): void {
    this.letters = [];
    this.lastLetterTime = null;
  }
  //#endregion
}

function isSpace(char: string): boolean {
  return char === " " || char === "\n";
}

function isLetter(char: string): boolean {
  return /^[a-z]$/i.test(char);
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}
