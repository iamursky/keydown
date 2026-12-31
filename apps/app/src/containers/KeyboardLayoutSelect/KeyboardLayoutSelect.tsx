"use client";

import type { FC } from "react";

import { KeyboardLayoutSchema } from "@keydown/schemas";

import { usePreferences } from "@/hooks/usePreferences";
import { LAYOUT_NAMES } from "@/utils/keyboards";

export const KeyboardLayoutSelect: FC = () => {
  const { preferences, updatePreferences } = usePreferences();

  return (
    <select
      aria-label="Keyboard layout"
      value={preferences.keyboardLayout}
      onChange={(e) => {
        updatePreferences({ keyboardLayout: KeyboardLayoutSchema.parse(e.target.value) });
        /* The next key press is for the text, not for the list. */
        e.target.blur();
      }}
      className="select select-outline select-xs h-5 w-28 font-normal tracking-normal normal-case"
    >
      {KeyboardLayoutSchema.options.map((layout) => (
        <option key={layout} value={layout}>
          {LAYOUT_NAMES[layout]}
        </option>
      ))}
    </select>
  );
};
