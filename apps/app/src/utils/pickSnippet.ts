interface IPickSnippetOptions {
  snippets: string[];
  /** The snippets on the screen before, to not repeat them at once. */
  exclude: string[];
  /** Weak spots, as in the usual texts. */
  ngrams: string[];
  random?: () => number;
}

const CANDIDATES = 3;

/** Returns a random snippet, more often one with the weak spots of the user. */
export function pickSnippet({
  snippets,
  exclude,
  ngrams,
  random = Math.random,
}: IPickSnippetOptions): string {
  const fresh = snippets.filter((snippet) => !exclude.includes(snippet));
  const pool = fresh.length > 0 ? fresh : snippets;

  const candidates = Array.from(
    { length: CANDIDATES },
    () => pool[Math.floor(random() * pool.length)],
  );

  return candidates.reduce((best, snippet) =>
    countNgrams(snippet, ngrams) > countNgrams(best, ngrams) ? snippet : best,
  );
}

function countNgrams(snippet: string, ngrams: string[]): number {
  const text = snippet.toLowerCase();

  return ngrams.reduce((sum, ngram) => sum + text.split(ngram).length - 1, 0);
}
