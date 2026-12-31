"use client";

import type { FC } from "react";

import { BookIdSchema } from "@keydown/schemas";

import { BOOK_TITLES } from "@/constants/books";
import { useTrain } from "@/contexts/train";
import { usePreferences } from "@/hooks/usePreferences";
import { useReading } from "@/hooks/useReading";

/** Which book to type, and how much of it is done. */
export const BookSettings: FC = () => {
  const { restartReading } = useTrain();
  const { preferences, updatePreferences } = usePreferences();
  const { parts, position } = useReading();

  const percent = parts?.length ? Math.floor((position / parts.length) * 100) : 0;

  return (
    <div role="group" aria-label="Book" className="flex items-center gap-2">
      <select
        aria-label="Book"
        value={preferences.bookId}
        onChange={(e) => {
          updatePreferences({ bookId: BookIdSchema.parse(e.target.value) });
          e.target.blur();
        }}
        className="select select-outline select-sm h-8 w-52"
      >
        {BookIdSchema.options.map((bookId) => (
          <option key={bookId} value={bookId}>
            {BOOK_TITLES[bookId]}
          </option>
        ))}
      </select>
      {position > 0 && (
        <>
          <span className="text-base-content/65 text-sm">{percent}% done</span>
          <button
            type="button"
            className="btn btn-ghost btn-sm text-base-content/65 font-normal"
            onMouseDown={(e) => e.preventDefault()}
            onClick={restartReading}
          >
            From the beginning
          </button>
        </>
      )}
    </div>
  );
};
