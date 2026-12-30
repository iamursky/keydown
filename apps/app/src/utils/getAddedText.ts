/**
 * Returns the characters added at the end of a text field between two events.
 * Deletions and autocorrect replacements must not type characters again,
 * because the trainer has no backspace. Only the space that triggered the
 * replacement is new.
 */
export function getAddedText(previous: string, current: string): string {
  if (current.startsWith(previous)) return current.slice(previous.length);

  return current.endsWith(" ") ? " " : "";
}
