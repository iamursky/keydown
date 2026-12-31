export interface ITextChange {
  /** How many characters are gone from the end. */
  erased: number;
  added: string;
}

/**
 * Returns what happened at the end of a text field between two events.
 * An autocorrect replacement must not type the word again: only the space
 * that triggered it is new.
 */
export function getTextChange(previous: string, current: string): ITextChange {
  if (current.startsWith(previous)) {
    return { erased: 0, added: current.slice(previous.length) };
  }

  if (previous.startsWith(current)) {
    return { erased: previous.length - current.length, added: "" };
  }

  return { erased: 0, added: current.endsWith(" ") ? " " : "" };
}
