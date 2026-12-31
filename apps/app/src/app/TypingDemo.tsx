"use client";

import type { FC } from "react";

import { useEffect, useState } from "react";

import { Keyboard } from "@/components/Keyboard";
import { LEARN_START_LETTERS, LETTER_ORDER } from "@/constants/learning";
import { getKeyboardKeys, getKeysForChar } from "@/utils/keyboards";

/** Learn mode that types by itself: the first letters and a split keyboard. */
export const TypingDemo: FC = () => {
  const [position, setPosition] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const id = setInterval(
      () => setPosition((current) => (current + 1) % DEMO_TEXT.length),
      KEY_INTERVAL_MS,
    );

    return () => clearInterval(id);
  }, []);

  const activeKeys = getKeysForChar(DEMO_KEYS, DEMO_TEXT[position]);

  return (
    <div
      aria-hidden="true"
      className="border-base-content/30 bg-base-300 mx-auto max-w-3xl overflow-hidden rounded-2xl border px-4 py-8 shadow-2xl shadow-black/30 sm:px-8"
    >
      <p className="mb-8 text-center text-xl tracking-wide sm:text-3xl">
        <span className="text-primary/35">{DEMO_TEXT.slice(0, position)}</span>
        <span className="text-primary border-primary border-b-2">
          {DEMO_TEXT[position] === " " ? "\u00a0" : DEMO_TEXT[position]}
        </span>
        <span>{DEMO_TEXT.slice(position + 1)}</span>
      </p>

      <Keyboard
        keys={DEMO_KEYS}
        activeKeyIds={activeKeys.map(({ id }) => id)}
        lockedLetters={LOCKED_LETTERS}
      />

      <p className="text-base-content/50 mt-4 text-center text-xs">
        {activeKeys.map(({ finger }) => finger).join(" + ")}
      </p>
    </div>
  );
};

/* Only the first six letters, like in the first session. */
const DEMO_TEXT = "note into one tea neat";
const KEY_INTERVAL_MS = 450;

const DEMO_KEYS = getKeyboardKeys("qwerty", "split");
const LOCKED_LETTERS = new Set(LETTER_ORDER.slice(LEARN_START_LETTERS));
