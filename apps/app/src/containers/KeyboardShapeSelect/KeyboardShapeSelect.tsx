"use client";

import type { FC } from "react";

import { KeyboardShapeSchema } from "@keydown/schemas";

import { usePreferences } from "@/hooks/usePreferences";
import { SHAPE_NAMES } from "@/utils/keyboards";

export const KeyboardShapeSelect: FC = () => {
  const { preferences, updatePreferences } = usePreferences();

  return (
    <select
      aria-label="Keyboard model"
      value={preferences.keyboardShape}
      onChange={(e) => {
        updatePreferences({ keyboardShape: KeyboardShapeSchema.parse(e.target.value) });
        /* The next key press is for the text, not for the list. */
        e.target.blur();
      }}
      className="select select-outline select-sm h-8 w-32 font-normal tracking-normal normal-case"
    >
      {KeyboardShapeSchema.options.map((shape) => (
        <option key={shape} value={shape}>
          {SHAPE_NAMES[shape]}
        </option>
      ))}
    </select>
  );
};
