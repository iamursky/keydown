"use client";

import type { FC } from "react";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Shortcuts } from "@/components/Shortcuts";
import { useTrain } from "@/contexts/train";
import { useRefState } from "@/hooks/useRefState";
import { isTextField } from "@/utils/isTextField";

export const HotkeysListener: FC = () => {
  const router = useRouter();

  const [showShortcuts, setShowShortcuts] = useState<boolean>(false);

  const { view, reset } = useTrain();

  const stateRef = useRefState({
    showShortcuts,
    isStarted: view.isStarted,
    currentChar: view.text[view.marks.length],
    reset,
    setShowShortcuts,
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toUpperCase();
      const state = stateRef.current;

      /* Before the first key, a key that the text does not expect is a hotkey.
       * After it, only Escape is: the text itself can contain any character. */
      const isHotkey =
        !state.isStarted &&
        e.key !== state.currentChar &&
        !e.ctrlKey &&
        !e.metaKey &&
        !isTextField(e.target);

      if (key === "?" && isHotkey && !state.showShortcuts) {
        state.setShowShortcuts(true);
        return;
      }

      // Hide shortcuts on Escape or "?" press
      if (state.showShortcuts) {
        if (key === "ESCAPE" || key === "?") {
          state.setShowShortcuts(false);
          return;
        }
      }

      if (key === "P" && isHotkey) router.push("/profile");

      // Reset session on Escape press
      if (key === "ESCAPE") {
        state.reset();
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [router, stateRef]);

  if (showShortcuts) {
    return <Shortcuts onClose={() => setShowShortcuts(false)} />;
  }

  return null;
};
