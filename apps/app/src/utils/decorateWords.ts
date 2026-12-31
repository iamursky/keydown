interface IDecorateWordsOptions {
  usePunctuation?: boolean;
  useNumbers?: boolean;
  useSymbols?: boolean;
  /** Digits and symbols the user mistypes. They appear more often. */
  weakCharacters?: string[];
  random?: () => number;
}

/** Stands for the word in a template. */
const WORD = "•";

const NUMBER_SHARE = 0.2;
const SYMBOL_SHARE = 0.5;
const PUNCTUATION_SHARE = 0.25;

/* How often a weak character decides which template or digit is used. */
const WEAK_SHARE = 0.6;

const MIN_SENTENCE_WORDS = 4;
const SENTENCE_END_SHARE = 0.25;

const SENTENCE_ENDS = [".", ".", ".", "?", "!"];

const PUNCTUATION_TEMPLATES = ["•,", "•,", "•,", "•;", "•:", "•'s", '"•"', "(•)"];

/* Together they cover every symbol of an ANSI keyboard. */
const SYMBOL_TEMPLATES = [
  "(•)",
  "•()",
  "[•]",
  "•[0]",
  "{•}",
  "<•>",
  "</•>",
  '"•"',
  "'•'",
  "`•`",
  "•;",
  "•:",
  "•,",
  "•_id",
  "_•",
  "--•",
  "+•",
  "•++",
  "•=",
  "==•",
  "!=•",
  "!•",
  "=>•",
  "->•",
  "*•",
  "/•",
  "../•",
  "~/•",
  "\\•",
  "|•",
  "||•",
  "&•",
  "&&•",
  "#•",
  "@•",
  "$•",
  "%•",
  "^•",
  "•?",
];

/** Adds capital letters, punctuation, numbers and symbols to plain words. */
export function decorateWords(
  words: string[],
  {
    usePunctuation = false,
    useNumbers = false,
    useSymbols = false,
    weakCharacters = [],
    random = Math.random,
  }: IDecorateWordsOptions,
): string[] {
  const weakDigits = weakCharacters.filter((char) => /\d/.test(char));
  const weakSymbols = weakCharacters.filter((char) => !/\d/.test(char));

  function pick<T>(items: T[]): T {
    return items[Math.floor(random() * items.length)];
  }

  function applyTemplate(templates: string[], word: string): string {
    const weak = templates.filter((template) =>
      weakSymbols.some((symbol) => template.includes(symbol)),
    );
    const useWeak = weak.length > 0 && random() < WEAK_SHARE;

    return pick(useWeak ? weak : templates).replace(WORD, () => word);
  }

  function makeNumber(): string {
    const length = 1 + Math.floor(random() * 4);

    const digits = Array.from({ length }, () => {
      const useWeak = weakDigits.length > 0 && random() < WEAK_SHARE;

      return useWeak ? pick(weakDigits) : String(Math.floor(random() * 10));
    });

    return digits.join("");
  }

  let sentenceWords = 0;

  return words.map((word, index) => {
    const isLast = index === words.length - 1;

    let token = word;
    let isPlain = true;

    if (usePunctuation && sentenceWords === 0) {
      token = token[0].toUpperCase() + token.slice(1);
    } else if (useNumbers && random() < NUMBER_SHARE) {
      token = makeNumber();
      isPlain = false;
    }

    if (isPlain && useSymbols && random() < SYMBOL_SHARE) {
      token = applyTemplate(SYMBOL_TEMPLATES, token);
      isPlain = false;
    }

    if (!usePunctuation) return token;

    sentenceWords += 1;

    const endsSentence =
      isLast || (sentenceWords >= MIN_SENTENCE_WORDS && random() < SENTENCE_END_SHARE);

    if (endsSentence) {
      sentenceWords = 0;

      return token.replace(/[,;:?]$/, "") + pick(SENTENCE_ENDS);
    }

    return isPlain && random() < PUNCTUATION_SHARE
      ? applyTemplate(PUNCTUATION_TEMPLATES, token)
      : token;
  });
}
