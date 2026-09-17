import gentext from "gentext";

import { DEFAULT_WORDS_PER_SESSION } from "@/constants/profile";

type TGenerateTextOptions = {
  nounVerbRatio?: number;
  wordFrequency?: number;
  wordsPerSession?: number;
  excludeWords?: string[];
  ngrams?: string[];
};

export function generateText(options: TGenerateTextOptions = {}): string {
  return gentext({
    type: "nouns-and-verbs",
    numberOfWords: options.wordsPerSession ?? DEFAULT_WORDS_PER_SESSION,
    frequencyThreshold: options.wordFrequency ?? 0.8,
    nounToVerbRatio: options.nounVerbRatio ?? 0.5,
    excludeWords: options.excludeWords ?? [],
    ngrams: options.ngrams ?? [],
  });
}
