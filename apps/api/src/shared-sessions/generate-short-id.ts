import { customAlphabet } from "nanoid";

/* Mirrors apps/app/src/utils/generateShortId.ts so server-generated ids
 * stay indistinguishable from the ones created by the old client. */
const NUMBERS = "1234567890";
const LETTERS = "abcdefghijklmnopqrstuvwxyz";
const ALPHABET = NUMBERS + LETTERS + LETTERS.toUpperCase();
const SHORT_ID_LENGTH = 8;

const nanoid = customAlphabet(ALPHABET, SHORT_ID_LENGTH);

export function generateShortId(): string {
  return nanoid();
}
