import type { IPassagePart } from "@/utils/passages";

import { useCallback, useMemo } from "react";

import { useBook } from "@/api/getBook";
import { useCustomText } from "@/hooks/useCustomText";
import { usePreferences } from "@/hooks/usePreferences";
import { saveCustomText } from "@/utils/customText";
import { splitCustomText } from "@/utils/passages";

interface IUseReading {
  /** Null when the mode has no text to read in order, or while a book loads. */
  parts: IPassagePart[] | null;
  isError: boolean;
  /** The part to start the next session with. */
  position: number;
  savePosition: (position: number) => void;
}

/** The text that is typed from beginning to end: a book or a text of the user. */
export function useReading(): IUseReading {
  const { preferences, updatePreferences } = usePreferences();
  const { bookId, practiceMode, reading } = preferences;

  const { text, position } = useCustomText();
  const book = useBook(bookId, practiceMode === "books");

  const parts = useMemo<IPassagePart[] | null>(() => {
    if (practiceMode === "custom") return splitCustomText(text);
    if (practiceMode !== "books" || !book.data) return null;

    return book.data.map((sentence) => ({ text: sentence, separator: " " }));
  }, [practiceMode, text, book.data]);

  const savePosition = useCallback(
    (next: number) => {
      if (practiceMode === "custom") saveCustomText({ text, position: next });
      if (practiceMode === "books") {
        updatePreferences({ reading: { ...reading, [bookId]: next } });
      }
    },
    [bookId, practiceMode, reading, text, updatePreferences],
  );

  return {
    parts,
    isError: practiceMode === "books" && book.isError,
    position: practiceMode === "custom" ? position : (reading[bookId] ?? 0),
    savePosition,
  };
}
