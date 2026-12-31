import { describe, expect, it } from "vitest";

import { TypingSession } from "./TypingSession";

const KEY_MS = 100;

interface IOptions {
  text?: string;
  stopOnError?: boolean;
}

function start({ text = "the cat sat", stopOnError = false }: IOptions = {}) {
  const session = new TypingSession({ text, stopOnError, getNextText: () => "next one" });
  let now = 1_000_000;

  function press(keys: string) {
    for (const key of keys) {
      now += KEY_MS;
      if (key === "<") session.erase(now);
      else session.type(key, now);
    }
  }

  return { session, press, wait: (ms: number) => (now += ms), now: () => now };
}

describe("TypingSession", () => {
  it("counts five characters as a word", () => {
    const { session, press } = start({ text: "abcdefghij klmnopqrst uvw" });

    press("abcdefghij klmnopqrst");

    /* 21 characters in 2 seconds. */
    expect(session.getResult()).toMatchObject({
      wpm: 126,
      accuracy: 100,
      duration: 2,
      totalWords: 1,
    });
  });

  it("starts with the first right key", () => {
    const { session, press } = start();

    press("xq");
    expect(session.getView()).toMatchObject({ isStarted: false, marks: [] });

    press("t");
    expect(session.getView()).toMatchObject({ isStarted: true, marks: ["correct"] });
    expect(session.getResult().totalKeystrokes).toBe(1);
  });

  it("moves on after a typo and lets the user take it back", () => {
    const { session, press } = start();

    press("txe");
    expect(session.getView().marks).toEqual(["correct", "error", "correct"]);

    press("<<he");
    expect(session.getView().marks).toEqual(["correct", "fixed", "correct"]);
    expect(session.getResult()).toMatchObject({
      totalKeystrokes: 5,
      correctKeystrokes: 4,
    });
  });

  it("does not count a retyped character twice in the speed", () => {
    const { session, press } = start({ text: "abcdefghijk" });

    press("abc<<bc");

    /* Three characters are on the screen after 0.6 seconds. */
    expect(session.getResult()).toMatchObject({ wpm: 60, correctKeystrokes: 5 });
  });

  it("waits for the right key in the stop mode", () => {
    const { session, press } = start({ stopOnError: true });

    press("txx");
    expect(session.getView()).toMatchObject({ marks: ["correct"], isBlocked: true });

    press("h");
    expect(session.getView()).toMatchObject({
      marks: ["correct", "fixed"],
      isBlocked: false,
    });
    expect(session.getResult()).toMatchObject({
      totalKeystrokes: 4,
      correctKeystrokes: 2,
    });
  });

  it("gets back in step with the text at the space after a skipped letter", () => {
    const { session, press } = start({ text: "world cat" });

    press("wrld cat");

    expect(session.getView()).toMatchObject({ totalWords: 0 });
    press(" c");
    expect(session.getView()).toMatchObject({ totalWords: 1 });
    expect(session.getView().marks.at(-1)).toBe("correct");
  });

  it("erases by words", () => {
    const { session, press, now } = start();

    press("the ca");
    session.eraseWord(now());
    expect(session.getView().marks).toHaveLength(4);

    session.eraseWord(now());
    expect(session.getView()).toMatchObject({ marks: [], totalWords: 0 });
  });

  it("does not count long pauses as typing", () => {
    const { session, press, wait } = start();

    press("the ");
    wait(60_000);
    press("cat");

    expect(session.getResult().duration).toBeLessThan(6);
  });

  it("goes on with the next text and keeps the score", () => {
    const { session, press } = start({ text: "a cat" });

    press("a catnext");

    expect(session.getView()).toMatchObject({ text: "next one", totalWords: 2 });
    expect([...session.typedWords]).toEqual(["a", "cat"]);
    expect(session.getResult().correctKeystrokes).toBe(9);
  });

  it("remembers the n-grams of a mistake once", () => {
    const { session, press } = start({ stopOnError: true });

    press("thxxe");

    expect(session.getResult().ngrams).toEqual([{ ngram: "he" }, { ngram: "the" }]);
    expect(session.getResult().errorChartSnapshots[0]).toMatchObject({
      word: "the",
      ngram: "the",
    });
  });

  it("remembers a mistyped symbol by itself and ignores the case of letters", () => {
    const { session, press } = start({ text: "The (cat)", stopOnError: true });

    press("Thxe 9(cat0)");

    expect(session.getResult().ngrams.map(({ ngram }) => ngram)).toEqual([
      "he",
      "the",
      "(",
      ")",
    ]);
  });

  it("jumps over indents and counts them neither as typing nor as words", () => {
    const { session, press } = start({ text: "if x:\n    go on" });

    press("if x:a\n");
    expect(session.getView().marks).toHaveLength(10);
    expect(session.getView().totalWords).toBe(2);
    expect(session.getResult().correctKeystrokes).toBe(6);

    session.erase(0);
    expect(session.getView().marks).toHaveLength(5);

    press("\ngo ");
    expect(session.getView().totalWords).toBe(3);

    session.eraseWord(0);
    expect(session.getView().marks).toHaveLength(10);
  });

  it("keeps the first try of every letter", () => {
    const { session, press } = start({ text: "Tee to", stopOnError: true });

    press("Texxe to");

    expect(session.keyStats.get("t")).toEqual({
      hits: 2,
      errors: 0,
      timed: 1,
      totalMs: 100,
    });
    expect(session.keyStats.get("e")).toEqual({
      hits: 1,
      errors: 1,
      timed: 1,
      totalMs: 100,
    });
  });

  it("adds a chart point for every second", () => {
    const { session, press, now } = start({ text: "abcdefghijklmnopqrstuvwxyz" });

    press("abcdefghijk");
    session.tick(now());
    session.tick(now() + 10);

    expect(session.getResult().wpmChartSnapshots).toEqual([{ second: 1, wpm: 132 }]);
  });
});
