"use client";

import type { FC, PropsWithChildren } from "react";

import { useMemo } from "react";

import { Keyboard } from "@/components/Keyboard";
import { LETTER_ORDER } from "@/constants/learning";
import { useTrain } from "@/contexts/train";
import { useZsaKeyboard } from "@/contexts/zsaKeyboard";
import { usePreferences } from "@/hooks/usePreferences";
import { getKeyboardKeys, getKeysForChar } from "@/utils/keyboards";
import { START_PROGRESS } from "@/utils/learning";
import { getZsaKeyIdsForChar, getZsaKeys } from "@/utils/zsaKeys";

/** The keyboard under the text, with the next key and the finger for it. Children are its settings. */
export const TrainKeyboard: FC<PropsWithChildren> = ({ children }) => {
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

  const fingers = activeKeyIds.flatMap(
    (id) => keys.find((key) => key.id === id)?.finger ?? [],
  );

  return (
    <Keyboard
      className="max-w-4xl"
      /* Leaves room for the text on a low screen. */
      maxHeight="34dvh"
      keys={keys}
      activeKeyIds={activeKeyIds}
      pressedKeyIds={zsaKeys ? pressedKeyIds : undefined}
      lockedLetters={lockedLetters}
    >
      <div className="mt-3 flex flex-col items-center justify-between gap-2 sm:min-h-8 sm:flex-row">
        <p className="text-base-content/65 h-5 text-sm whitespace-nowrap first-letter:uppercase">
          {fingers.join(" + ")}
        </p>
        {children}
      </div>
    </Keyboard>
  );
};
