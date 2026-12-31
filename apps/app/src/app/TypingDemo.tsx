"use client";

import type { FC } from "react";

import { useEffect, useState } from "react";

import { Keyboard } from "@/components/Keyboard";
import { LEARN_START_LETTERS, LETTER_ORDER } from "@/constants/learning";
import { getKeyboardKeys, getKeysForChar } from "@/utils/keyboards";

/** Learn mode that types by itself: the first letters and a split keyboard. */
export const TypingDemo: FC = () => {
  const [position, setPosition] = useState(START_POSITION);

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
      className="rounded-box bg-base-300 border-base-content/10 border px-4 py-8 sm:px-10 sm:py-14"
    >
      <p className="mb-10 text-center font-mono text-lg whitespace-pre-wrap sm:text-3xl">
        <span className="text-base-content/45">{DEMO_TEXT.slice(0, position)}</span>
        <span className="bg-primary text-primary-content">{DEMO_TEXT[position]}</span>
        <span>{DEMO_TEXT.slice(position + 1)}</span>
      </p>

      <Keyboard
        className="mx-auto max-w-3xl"
        keys={DEMO_KEYS}
        activeKeyIds={activeKeys.map(({ id }) => id)}
        lockedLetters={LOCKED_LETTERS}
      />

      <p className="text-base-content/65 mt-6 text-center text-sm first-letter:uppercase">
        {activeKeys.map(({ finger }) => finger).join(" + ")}
      </p>
    </div>
  );
};

/* Only the first six letters, like in the first session. */
const DEMO_TEXT = "note into one tea neat";
const START_POSITION = 5;
const KEY_INTERVAL_MS = 450;

const DEMO_KEYS = getKeyboardKeys("qwerty", "split");
const LOCKED_LETTERS = new Set(LETTER_ORDER.slice(LEARN_START_LETTERS));
