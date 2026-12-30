export const TRAIN_NGRAM_MAX = 5;

/* The hidden input that opens the on-screen keyboard on touch devices. */
export const TRAIN_INPUT_ID = "train-input";

/* How many weak n-grams a session stores and a generated text targets. */
export const TRAIN_WEAK_NGRAMS_LIMIT = 8;

/* The worst n-gram from past sessions weighs as much as this many errors in
 * the current session, so fresh mistakes quickly take over. */
export const TRAIN_HISTORY_WEIGHT = 3;

/* A mistake from this many days ago counts half as much as one from today. */
export const TRAIN_HISTORY_HALF_LIFE_DAYS = 7;

/* gentext at threshold 1 picks from exactly `numberOfWords` top words, which
 * leaves nothing to choose for weak n-grams. 0.95 keeps the ~190 most common. */
export const TRAIN_MAX_FREQUENCY_THRESHOLD = 0.95;

/* Matches the dictionary (2886 nouns, 609 verbs). An even split would reach
 * far down the short verb list and add rare words to a "common" text. */
export const TRAIN_NOUN_VERB_RATIO = 0.8;
