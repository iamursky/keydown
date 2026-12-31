import type { TBookId } from "@keydown/schemas";

import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/constants/queryKeys";

/** Returns the sentences of the book. */
async function getBook(bookId: TBookId): Promise<string[]> {
  const response = await fetch(`/books/${bookId}.json`);

  if (!response.ok) throw new Error(`Book ${bookId}: ${response.status}`);

  return (await response.json()) as string[];
}

export function useBook(bookId: TBookId, isEnabled: boolean) {
  return useQuery({
    enabled: isEnabled,
    queryKey: queryKeys.book(bookId),
    queryFn: () => getBook(bookId),
    staleTime: Infinity,
  });
}
