"use client";

import type { FC } from "react";

import { useMemo } from "react";

import { Keyboard } from "@/components/Keyboard";
import { LETTER_ORDER } from "@/constants/learning";
import { useTrain } from "@/contexts/train";
import { usePreferences } from "@/hooks/usePreferences";
import { getKeyboardKeys, getKeysForChar } from "@/utils/keyboards";
import { START_PROGRESS } from "@/utils/learning";

/** The keyboard under the text, with the next key and the finger for it. */
export const TrainKeyboard: FC = () => {
  const { view } = useTrain();
  const { preferences } = usePreferences();
  const { keyboardLayout, keyboardShape, learning, practiceMode } = preferences;

  const keys = useMemo(
    () => getKeyboardKeys(keyboardLayout, keyboardShape),
    [keyboardLayout, keyboardShape],
  );

  const { unlocked } = learning[keyboardLayout] ?? START_PROGRESS;
  const lockedLetters = useMemo(
    () => new Set(practiceMode === "learn" ? LETTER_ORDER.slice(unlocked) : ""),
    [practiceMode, unlocked],
  );

  const nextChar = view.text[view.marks.length];
  const activeKeys = nextChar ? getKeysForChar(keys, nextChar) : [];

  return (
    <div className="flex w-full flex-col items-center gap-2">
      <Keyboard
        keys={keys}
        activeKeyIds={activeKeys.map(({ id }) => id)}
        lockedLetters={lockedLetters}
      />
      <p className="text-base-content/50 h-4 text-xs">
        {activeKeys.map(({ finger }) => finger).join(" + ")}
      </p>
    </div>
  );
};
