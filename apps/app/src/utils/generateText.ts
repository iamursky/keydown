import gentext from "gentext";

import { DEFAULT_WORD_FREQUENCY, DEFAULT_WORDS_PER_SESSION } from "@/constants/profile";
import { TRAIN_MAX_FREQUENCY_THRESHOLD } from "@/constants/train";

type TGenerateTextOptions = {
  wordFrequency?: number;
  wordsPerSession?: number;
  excludeWords?: string[];
  ngrams?: string[];
};

export function generateText(options: TGenerateTextOptions = {}): string {
  return gentext({
    type: "all",
    numberOfWords: options.wordsPerSession ?? DEFAULT_WORDS_PER_SESSION,
    frequencyThreshold:
      (options.wordFrequency ?? DEFAULT_WORD_FREQUENCY) * TRAIN_MAX_FREQUENCY_THRESHOLD,
    excludeWords: options.excludeWords ?? [],
    ngrams: options.ngrams ?? [],
  });
}
