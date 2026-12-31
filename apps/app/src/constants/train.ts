export const TRAIN_NGRAM_MAX = 5;

/* The hidden input that opens the on-screen keyboard on touch devices. */
export const TRAIN_INPUT_ID = "train-input";

/* How many weak n-grams a session stores and a generated text targets. */
export const TRAIN_WEAK_NGRAMS_LIMIT = 8;

/* The worst n-gram from past sessions weighs as much as this many errors in
 * the current session, so fresh mistakes quickly take over. */
export const TRAIN_HISTORY_WEIGHT = 3;

/* A slow n-gram matters half as much as a mistyped one. */
export const TRAIN_SLOW_WEIGHT = 0.5;

/* An n-gram is slow when it takes this many times longer than the usual one. */
export const TRAIN_SLOW_RATIO = 1.4;

/* Fewer samples than this say nothing about the speed. */
export const TRAIN_SLOW_MIN_SAMPLES = 2;
export const TRAIN_SLOW_MIN_NGRAMS = 10;

export const TRAIN_SLOW_NGRAMS_LIMIT = 5;

/* A longer break between two keys is a pause: the rest of it is not typing
 * time and does not lower the speed. */
export const TRAIN_MAX_PAUSE_MS = 5000;

/* A mistake from this many days ago counts half as much as one from today. */
export const TRAIN_HISTORY_HALF_LIFE_DAYS = 7;

/* gentext at threshold 1 picks from exactly `numberOfWords` top words, which
 * leaves nothing to choose for weak n-grams. 0.95 keeps the ~550 most common. */
export const TRAIN_MAX_FREQUENCY_THRESHOLD = 0.95;
