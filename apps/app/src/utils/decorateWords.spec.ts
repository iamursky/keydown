import { describe, expect, it } from "vitest";

import { decorateWords } from "./decorateWords";

const WORDS = Array.from({ length: 400 }, () => "word");

/* A small deterministic generator, so that the shares below never flake. */
function createRandom(): () => number {
  let seed = 42;

  return () => {
    seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648;

    return seed / 2_147_483_648;
  };
}

function decorate(options: Parameters<typeof decorateWords>[1]): string[] {
  return decorateWords(WORDS, { random: createRandom(), ...options });
}

describe("decorateWords", () => {
  it("leaves the words alone by default", () => {
    expect(decorate({})).toEqual(WORDS);
  });

  it("keeps the number of words and adds no spaces", () => {
    const tokens = decorate({ usePunctuation: true, useNumbers: true, useSymbols: true });

    expect(tokens).toHaveLength(WORDS.length);
    expect(tokens.every((token) => /^\S+$/.test(token))).toBe(true);
  });

  it("makes sentences", () => {
    const tokens = decorate({ usePunctuation: true });

    expect(tokens[0]).toMatch(/^"?\(?Word/);
    expect(tokens.at(-1)).toMatch(/[.?!]$/);

    tokens.forEach((token, i) => {
      if (/[.?!]$/.test(token) && tokens[i + 1]) expect(tokens[i + 1]).toMatch(/Word/);
    });
  });

  it("ends a sentence with one mark", () => {
    const tokens = decorate({ usePunctuation: true, useSymbols: true });

    expect(tokens.filter((token) => /[,;:?][.?!]$/.test(token))).toEqual([]);
  });

  it("adds numbers", () => {
    const numbers = decorate({ useNumbers: true }).filter((token) => /^\d+$/.test(token));

    expect(numbers.length).toBeGreaterThan(40);
  });

  it("covers every symbol of the keyboard", () => {
    const text = decorateWords([...WORDS, ...WORDS], {
      random: createRandom(),
      useSymbols: true,
    }).join("");

    for (const symbol of "~`!@#$%^&*()-_=+[]{}\\|;:'\",.<>/?") {
      expect(text).toContain(symbol);
    }
  });

  it("repeats the characters the user mistypes", () => {
    const count = (tokens: string[]) => tokens.filter((t) => t.includes("{")).length;

    const usual = count(decorate({ useSymbols: true }));
    const targeted = count(decorate({ useSymbols: true, weakCharacters: ["{"] }));

    expect(targeted).toBeGreaterThan(usual * 5);

    const digits = decorate({ useNumbers: true, weakCharacters: ["7"] }).join("");
    expect(digits.match(/7/g)?.length).toBeGreaterThan(
      digits.match(/[0-689]/g)?.length ?? 0,
    );
  });
});
