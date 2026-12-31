/** A piece of a longer text. Pieces are typed whole and in order. */
export interface IPassagePart {
  text: string;
  /** What stands before the part, unless it is the first one on the screen. */
  separator: " " | "\n";
}

export interface IPassage {
  text: string;
  /** The first part of the passage. */
  start: number;
  /** The part that comes after the passage. */
  next: number;
  /** Where every part ends in the text, and the part to go on with from there. */
  ends: { offset: number; next: number }[];
}

export const EMPTY_PASSAGE: IPassage = { text: "", start: 0, next: 0, ends: [] };

/* A custom text of a few words must still fill a session. */
const MAX_PARTS = 500;

/** Takes parts until there are enough words. After the last part comes the first. */
export function takePassage(
  parts: IPassagePart[],
  start: number,
  numberOfWords: number,
): IPassage {
  /* The text can be shorter than it was when the place was saved. */
  const first = start < parts.length ? start : 0;
  const passage: IPassage = { text: "", start: first, next: first, ends: [] };

  while (
    parts.length > 0 &&
    passage.ends.length < MAX_PARTS &&
    countWords(passage.text) < numberOfWords
  ) {
    const { text, separator } = parts[passage.next];

    passage.text = passage.text ? passage.text + separator + text : text.trimStart();
    passage.next = (passage.next + 1) % parts.length;
    passage.ends.push({ offset: passage.text.length, next: passage.next });
  }

  return passage;
}

/** Returns the part to go on with, or null when no part is finished. */
export function getNextPart(passage: IPassage, typedLength: number): number | null {
  return passage.ends.findLast(({ offset }) => offset <= typedLength)?.next ?? null;
}

/** Cuts a text of the user into sentences. Line breaks and indents stay. */
export function splitCustomText(text: string): IPassagePart[] {
  return toKeyboardCharacters(text)
    .split("\n")
    .filter((line) => line.trim())
    .flatMap((line) =>
      line
        .trimEnd()
        .split(/(?<=[.!?]["')]?) +(?=\S)/)
        .map<IPassagePart>((sentence, i) => ({
          text: sentence,
          separator: i === 0 ? "\n" : " ",
        })),
    );
}

/** Replaces the characters that editors insert and keyboards don't have. */
export function toKeyboardCharacters(text: string): string {
  return text
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(/\t/g, "  ")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/[\u00a0\u202f]/g, " ")
    .replace(/[\u200b-\u200d\u00ad\ufeff]/g, "");
}

function countWords(text: string): number {
  return text.match(/\S+/g)?.length ?? 0;
}
