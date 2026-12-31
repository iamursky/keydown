"use client";

import type { FC } from "react";

import { SettingButton } from "@/components/SettingButton";
import { KeyboardLayoutSelect } from "@/containers/KeyboardLayoutSelect";
import { KeyboardShapeSelect } from "@/containers/KeyboardShapeSelect";
import { useZsaKeyboard } from "@/contexts/zsaKeyboard";
import { usePreferences } from "@/hooks/usePreferences";

/** How the keyboard on the screen looks, right under it. */
export const KeyboardSettings: FC = () => {
  const { preferences, updatePreferences } = usePreferences();
  const { practiceMode, showKeyboard } = preferences;

  const zsaKeyboard = useZsaKeyboard();
  const isZsaShown = zsaKeyboard.isConnected || zsaKeyboard.layout !== null;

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
      {showKeyboard && !zsaKeyboard.layout && <KeyboardShapeSelect />}
      {(showKeyboard || practiceMode === "learn") && <KeyboardLayoutSelect />}
      {zsaKeyboard.isSupported && (
        <SettingButton
          isActive={isZsaShown}
          title={
            isZsaShown
              ? "Disconnect the keyboard and forget its layout"
              : "Connect a Moonlander or Voyager to see your own layout and layers"
          }
          onClick={async () => {
            if (isZsaShown) return zsaKeyboard.disconnect();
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
