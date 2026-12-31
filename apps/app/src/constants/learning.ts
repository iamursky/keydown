/* The most useful letters first: even the first six make real words. */
export const LETTER_ORDER = "etaoinsrhlducmpgyfbwvkxqjz";

export const LEARN_START_LETTERS = 6;

/* A letter is learned at this share of the speed goal: the next letters slow
 * the user down anyway, and the goal itself is for the whole alphabet. */
export const LEARN_SPEED_SHARE = 0.5;
export const LEARN_MIN_WPM = 15;
/* Even fast typists start slowly on a new keyboard. */
export const LEARN_MAX_WPM = 35;
export const LEARN_MIN_ACCURACY = 0.9;

/* Fewer attempts than this say little about a letter. */
export const LEARN_MIN_ATTEMPTS = 10;

/* How much of the text is about the letter in focus and the weak n-grams. */
export const LEARN_FOCUS_SHARE = 0.5;
export const LEARN_NGRAM_SHARE = 0.2;

/** In the address of the trainer: turns on Learn. */
export const LEARN_PARAM = "learn";
