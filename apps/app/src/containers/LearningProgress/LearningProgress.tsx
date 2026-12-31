"use client";

import type { TLetterStats } from "@keydown/schemas";
import type { CSSProperties, FC } from "react";

import { clsx } from "clsx";

import { LETTER_ORDER } from "@/constants/learning";
import { usePreferences } from "@/hooks/usePreferences";
import {
  getFocusLetter,
  getLearnWpm,
  getLetterProgress,
  getLetterWpm,
  START_PROGRESS,
} from "@/utils/learning";

/** The alphabet in the order it opens, and what it takes to open the next letter. */
export const LearningProgress: FC = () => {
  const { preferences } = usePreferences();

  const progress = preferences.learning[preferences.keyboardLayout] ?? START_PROGRESS;
  const learnWpm = getLearnWpm(preferences.wpmGoal);
  const focusLetter = getFocusLetter(progress, learnWpm);

  return (
    <div className="flex flex-col items-center gap-2">
      <ol className="flex flex-wrap justify-center gap-1" aria-label="Letters">
        {Array.from(LETTER_ORDER, (letter, index) => {
          const isOpen = index < progress.unlocked;
          const stats = progress.letters[letter];
          const percent = Math.round(getLetterProgress(stats, learnWpm) * 100);

          return (
            <li
              key={letter}
              title={isOpen ? describeLetter(letter, stats) : "Not open yet"}
              className={clsx("keycap h-7 w-6 overflow-hidden md:h-9 md:w-8", {
                "keycap-locked": !isOpen,
                "keycap-primary": letter === focusLetter,
              })}
              style={{ "--key-unit": "2rem" } as CSSProperties}
            >
              <span className="text-xs uppercase md:text-sm">{letter}</span>
              {isOpen && (
                <span
                  className="h-0.5 rounded-full bg-current"
                  style={{
                    position: "absolute",
                    left: 6,
                    bottom: 4,
                    width: `${percent * 0.2}px`,
                  }}
                />
              )}
            </li>
          );
        })}
      </ol>
      <p className="text-base-content/65 text-center text-sm">
        {focusLetter
          ? `Focus: ${focusLetter.toUpperCase()}. Type every open letter at ${Math.round(learnWpm)} wpm to open the next one.`
          : "You know the whole alphabet. Switch to Words to get faster."}
      </p>
    </div>
  );
};

function describeLetter(letter: string, stats: TLetterStats | undefined): string {
  if (!stats) return `${letter.toUpperCase()}: not practiced yet`;

  const wpm = Math.round(getLetterWpm(stats));
  const accuracy = Math.round(stats.accuracy * 100);

  return `${letter.toUpperCase()}: ${wpm} wpm, ${accuracy}% accuracy`;
}
