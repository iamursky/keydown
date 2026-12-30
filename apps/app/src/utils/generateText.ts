import gentext from "gentext";

import { DEFAULT_WORD_FREQUENCY, DEFAULT_WORDS_PER_SESSION } from "@/constants/profile";
import { TRAIN_MAX_FREQUENCY_THRESHOLD, TRAIN_NOUN_VERB_RATIO } from "@/constants/train";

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
    frequencyThreshold:
      (options.wordFrequency ?? DEFAULT_WORD_FREQUENCY) * TRAIN_MAX_FREQUENCY_THRESHOLD,
    nounToVerbRatio: options.nounVerbRatio ?? TRAIN_NOUN_VERB_RATIO,
    excludeWords: options.excludeWords ?? [],
    ngrams: options.ngrams ?? [],
  });
}
