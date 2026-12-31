"use client";

import type { FC } from "react";

import { useMemo } from "react";

import { Keyboard } from "@/components/Keyboard";
import { LETTER_ORDER } from "@/constants/learning";
import { useTrain } from "@/contexts/train";
import { useZsaKeyboard } from "@/contexts/zsaKeyboard";
import { usePreferences } from "@/hooks/usePreferences";
import { getKeyboardKeys, getKeysForChar } from "@/utils/keyboards";
import { START_PROGRESS } from "@/utils/learning";
import { getZsaKeyIdsForChar, getZsaKeys } from "@/utils/zsaKeys";

/** The keyboard under the text, with the next key and the finger for it. */
export const TrainKeyboard: FC = () => {
  const { view } = useTrain();
  const { preferences } = usePreferences();
  const { keyboardLayout, keyboardShape, learning, practiceMode } = preferences;

  const { layout: zsaLayout, layer, pressedKeyIds } = useZsaKeyboard();

  const zsaKeys = useMemo(
    () => zsaLayout && getZsaKeys(zsaLayout, layer),
    [zsaLayout, layer],
  );
  const drawnKeys = useMemo(
    () => getKeyboardKeys(keyboardLayout, keyboardShape),
    [keyboardLayout, keyboardShape],
  );

  const keys = zsaKeys ?? drawnKeys;

  const { unlocked } = learning[keyboardLayout] ?? START_PROGRESS;
  const lockedLetters = useMemo(
    () => new Set(practiceMode === "learn" ? LETTER_ORDER.slice(unlocked) : ""),
    [practiceMode, unlocked],
  );

  const nextChar = view.text[view.marks.length];

  const activeKeyIds = useMemo(() => {
    if (!nextChar) return [];
    if (zsaLayout && zsaKeys) return getZsaKeyIdsForChar(zsaLayout, layer, nextChar);

    return getKeysForChar(drawnKeys, nextChar).map(({ id }) => id);
  }, [nextChar, zsaLayout, zsaKeys, layer, drawnKeys]);

  const fingers = activeKeyIds.map((id) => keys.find((key) => key.id === id)?.finger);

  return (
    <div className="flex w-full flex-col items-center gap-2">
      <Keyboard
        keys={keys}
        activeKeyIds={activeKeyIds}
        pressedKeyIds={zsaKeys ? pressedKeyIds : undefined}
        lockedLetters={lockedLetters}
      />
      <p className="text-base-content/50 h-4 text-xs">{fingers.join(" + ")}</p>
    </div>
  );
};
