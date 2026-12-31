import type { TBookId } from "@keydown/schemas";

/* All of them are in the public domain. The texts come from Project Gutenberg:
 * without headings, with the punctuation of a usual keyboard, cut into sentences. */
export const BOOK_TITLES: Record<TBookId, string> = {
  alice: "Alice in Wonderland",
  "time-machine": "The Time Machine",
  "sherlock-holmes": "Sherlock Holmes",
  "treasure-island": "Treasure Island",
  "jekyll-and-hyde": "Jekyll and Hyde",
  "pride-and-prejudice": "Pride and Prejudice",
};
