"use client";

import type { TPracticeMode } from "@keydown/schemas";
import type { FC } from "react";

import { clsx } from "clsx";

import { usePreferences } from "@/hooks/usePreferences";

/** What to practice with: the main choice on the training page. */
export const TrainModes: FC = () => {
  const { preferences, updatePreferences } = usePreferences();

  return (
    <div role="group" aria-label="Practice" className="flex items-center">
      {MODES.map(({ mode, label, title }) => {
        const isActive = mode === preferences.practiceMode;

        return (
          <button
            key={mode}
            type="button"
            aria-pressed={isActive}
            title={title}
            className={clsx(
              "h-8 flex-1 cursor-pointer rounded-md px-2.5 text-sm whitespace-nowrap transition-colors sm:px-3",
              isActive
                ? "bg-base-100 text-base-content font-medium"
                : "text-base-content/65 hover:text-base-content",
            )}
            /* Keep the focus where it is: a focused button would react to the space bar. */
            onMouseDown={(e) => e.preventDefault()}
            onClick={() =>
              updatePreferences(
                mode === "learn"
                  ? { practiceMode: mode, showKeyboard: true }
                  : { practiceMode: mode },
              )
            }
          >
            {label}
          </button>
        );
      })}
    </div>
  );
};

interface IMode {
  mode: TPracticeMode;
  label: string;
  title: string;
}

const MODES: IMode[] = [
  { mode: "words", label: "Words", title: "All letters, with more of your weak spots" },
  {
    mode: "learn",
    label: "Learn",
    title: "Learn a new keyboard or layout, a few letters at a time",
  },
  { mode: "books", label: "Books", title: "Type a classic book, a few sentences a day" },
  { mode: "code", label: "Code", title: "Real code with line breaks" },
  { mode: "custom", label: "My text", title: "Practice with any text you paste" },
];
