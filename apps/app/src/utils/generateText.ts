import gentext from "gentext";

import { DEFAULT_WORD_FREQUENCY, DEFAULT_WORDS_PER_SESSION } from "@/constants/profile";
import { TRAIN_MAX_FREQUENCY_THRESHOLD } from "@/constants/train";
import { decorateWords } from "@/utils/decorateWords";
import { generateLearningText } from "@/utils/generateLearningText";

interface ILearningOptions {
  letters: string[];
  focusLetter: string | null;
}

interface IGenerateTextOptions {
  wordFrequency?: number;
  wordsPerSession?: number;
  excludeWords?: string[];
  /** Weak spots, worst first: letter combinations, digits and symbols. */
  ngrams?: string[];
  /** Uses only words from the open letters. */
  learning?: ILearningOptions;
  usePunctuation?: boolean;
  useNumbers?: boolean;
  useSymbols?: boolean;
}

export function generateText(options: IGenerateTextOptions = {}): string {
  const {
    wordFrequency = DEFAULT_WORD_FREQUENCY,
    wordsPerSession = DEFAULT_WORDS_PER_SESSION,
    excludeWords = [],
    ngrams = [],
    learning,
    ...decorations
  } = options;

  const letterNgrams = ngrams.filter(isLetters);

  const words = learning
    ? generateLearningText({
        ...learning,
        numberOfWords: wordsPerSession,
        ngrams: letterNgrams,
      })
    : gentext({
        type: "all",
        numberOfWords: wordsPerSession,
        frequencyThreshold: wordFrequency * TRAIN_MAX_FREQUENCY_THRESHOLD,
        excludeWords: excludeWords.map(getBareWord),
        ngrams: letterNgrams,
      }).split(" ");

  return decorateWords(words, {
    ...decorations,
    weakCharacters: ngrams.filter((ngram) => !isLetters(ngram)),
  }).join(" ");
}

function getBareWord(word: string): string {
  return word.toLowerCase().replace(/[^a-z]/g, "");
}

function isLetters(ngram: string): boolean {
  return /^[a-z]+$/i.test(ngram);
}
