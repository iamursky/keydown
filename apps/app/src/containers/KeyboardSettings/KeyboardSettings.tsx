"use client";

import type { FC } from "react";

import { SettingButton } from "@/components/SettingButton";
import { KeyboardLayoutSelect } from "@/containers/KeyboardLayoutSelect";
import { useZsaKeyboard } from "@/contexts/zsaKeyboard";
import { usePreferences } from "@/hooks/usePreferences";

/** How the keyboard on the screen looks, right under it. */
export const KeyboardSettings: FC = () => {
  const { preferences, updatePreferences } = usePreferences();
  const { keyboardShape, practiceMode, showKeyboard } = preferences;

  const zsaKeyboard = useZsaKeyboard();

  return (
    <div
      role="group"
      aria-label="Keyboard"
      className="flex flex-wrap items-center justify-center gap-1"
    >
      <SettingButton
        isActive={showKeyboard}
        title="Show which key to press"
        onClick={() => updatePreferences({ showKeyboard: !showKeyboard })}
      >
        Keyboard
      </SettingButton>
      {showKeyboard && !zsaKeyboard.layout && (
        <SettingButton
          isActive={keyboardShape === "split"}
          title="Two halves with straight columns, like Moonlander or Ergodox"
          onClick={() =>
            updatePreferences({
              keyboardShape: keyboardShape === "split" ? "standard" : "split",
            })
          }
        >
          Split
        </SettingButton>
      )}
      {(showKeyboard || practiceMode === "learn") && <KeyboardLayoutSelect />}
      {zsaKeyboard.isSupported && (
        <SettingButton
          isActive={zsaKeyboard.isConnected}
          title={
            zsaKeyboard.isConnected
              ? "Disconnect the keyboard"
              : "Connect a Moonlander or Voyager to see your own layout and layers"
          }
          onClick={async () => {
            if (zsaKeyboard.isConnected) return zsaKeyboard.disconnect();
            if (await zsaKeyboard.connect()) updatePreferences({ showKeyboard: true });
          }}
        >
          {zsaKeyboard.layout?.title ??
            (zsaKeyboard.isConnected ? "Connected" : "Connect ZSA")}
        </SettingButton>
      )}
    </div>
  );
};
