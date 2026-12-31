import type {
  TBookId,
  TCodeLanguage,
  TErrorMode,
  TKeyboardLayout,
  TKeyboardShape,
  TPracticeMode,
} from "@keydown/schemas";

export const DEFAULT_WPM_GOAL = 60;
export const WPM_GOAL_MIN = 10;
export const WPM_GOAL_MAX = 200;
export const WPM_GOAL_STEP = 5;

export const DEFAULT_ACCURACY_GOAL = 95;
export const ACCURACY_GOAL_MIN = 50;
export const ACCURACY_GOAL_MAX = 100;
export const ACCURACY_GOAL_STEP = 1;

export const DEFAULT_WORD_FREQUENCY = 1;
export const WORD_FREQUENCY_MIN = 0;
export const WORD_FREQUENCY_MAX = 1;
export const WORD_FREQUENCY_STEP = 0.1;

export const DEFAULT_WORDS_PER_SESSION = 20;
export const WORDS_PER_SESSION_MIN = 1;
export const WORDS_PER_SESSION_MAX = 100;
export const WORDS_PER_SESSION_STEP = 1;

/** The lengths offered above the text. The preferences allow any other. */
export const SESSION_LENGTHS = [10, 20, 50, 100];

export const DEFAULT_HIGHLIGHT_ERRORS = true;

export const DEFAULT_ERROR_MODE: TErrorMode = "continue";

export const DEFAULT_PRACTICE_MODE: TPracticeMode = "words";
export const DEFAULT_KEYBOARD_LAYOUT: TKeyboardLayout = "qwerty";
export const DEFAULT_KEYBOARD_SHAPE: TKeyboardShape = "standard";
export const DEFAULT_SHOW_KEYBOARD = true;
export const DEFAULT_BOOK_ID: TBookId = "alice";
export const DEFAULT_CODE_LANGUAGE: TCodeLanguage = "typescript";
