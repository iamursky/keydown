"use client";

import type { FC } from "react";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Shortcuts } from "@/components/Shortcuts";
import { useTrain } from "@/contexts/train";
import { useRefState } from "@/hooks/useRefState";

export const HotkeysListener: FC = () => {
  const router = useRouter();

  const [showShortcuts, setShowShortcuts] = useState<boolean>(false);

  // prettier-ignore
  const {
    charIndex,
    startTime,
    text,
    totalWords,
    handleReset,
  } = useTrain();

  const stateRef = useRefState({
    showShortcuts,
    startTime,
    totalWords,
    currentChar: text[charIndex],
    handleReset,
    setShowShortcuts,
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toUpperCase();
      const state = stateRef.current;

      // Show shortcuts on "?" press
      if (key === "?") {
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

      // Go to profile page on "P" press
      if (state.startTime === null && e.key !== state.currentChar) {
        if (e.key.toUpperCase() === "P") router.push("/profile");
      }

      // Reset session on Escape press
      if (key === "ESCAPE") {
        state.handleReset();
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
