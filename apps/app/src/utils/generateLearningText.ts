import gentext, { MAX_ALL_WORDS } from "gentext";

import { LEARN_FOCUS_SHARE, LEARN_NGRAM_SHARE } from "@/constants/learning";

interface IGenerateLearningTextOptions {
  numberOfWords: number;
  letters: string[];
  /** The letter that about half of the words must have. */
  focusLetter: string | null;
  ngrams?: string[];
  random?: () => number;
}

/** Returns real words made only of the open letters. */
export function generateLearningText({
  numberOfWords,
  letters,
  focusLetter,
  ngrams = [],
  random = Math.random,
}: IGenerateLearningTextOptions): string[] {
  const known = new RegExp(`^[${letters.join("")}]{2,}$`);
  const pool = getDictionary().filter((word) => known.test(word));

  const withFocus = pool.filter((word) => focusLetter && word.includes(focusLetter));
  const withNgrams = pool.filter((word) => ngrams.some((ngram) => word.includes(ngram)));

  const words: string[] = [];

  for (let i = 0; i < numberOfWords; i++) {
    const share = random();

    let candidates = pool;

    if (share < LEARN_FOCUS_SHARE && withFocus.length > 0) candidates = withFocus;
    else if (share > 1 - LEARN_NGRAM_SHARE && withNgrams.length > 0) {
      candidates = withNgrams;
    }

    words.push(pickNew(candidates, words, random));
  }

  return words;
}

/* The first letters make only a few dozen words, so a word can come back. */
const MAX_TRIES = 8;

function pickNew(candidates: string[], used: string[], random: () => number): string {
  let word = "";

  for (let i = 0; i < MAX_TRIES; i++) {
    word = candidates[Math.floor(random() * candidates.length)];
    if (!used.includes(word)) return word;
  }

  return word;
}

let dictionary: string[] | null = null;

function getDictionary(): string[] {
  dictionary ??= gentext({
    type: "all",
    numberOfWords: MAX_ALL_WORDS,
    frequencyThreshold: 0,
  }).split(" ");

  return dictionary;
}
