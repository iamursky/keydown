"use client";

import type { FC, ReactNode } from "react";

import { clsx } from "clsx";

import { SESSION_LENGTHS } from "@/constants/profile";
import { KeyboardLayoutSelect } from "@/containers/KeyboardLayoutSelect";
import { useZsaKeyboard } from "@/contexts/zsaKeyboard";
import { usePreferences } from "@/hooks/usePreferences";

/** The settings people change between sessions, right above the text. */
export const TrainSettings: FC = () => {
  const { preferences, updatePreferences } = usePreferences();
  const {
    errorMode,
    keyboardShape,
    practiceMode,
    showKeyboard,
    useNumbers,
    usePunctuation,
    useSymbols,
    wordsPerSession,
  } = preferences;

  const zsaKeyboard = useZsaKeyboard();

  const stopsOnTypo = errorMode === "stop";

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
      <div role="group" aria-label="Practice" className="flex items-center">
        <SettingButton
          isActive={practiceMode === "words"}
          title="All letters, with more of your weak spots"
          onClick={() => updatePreferences({ practiceMode: "words" })}
        >
          Words
        </SettingButton>
        <SettingButton
          isActive={practiceMode === "learn"}
          title="Learn a new keyboard or layout, a few letters at a time"
          onClick={() => updatePreferences({ practiceMode: "learn", showKeyboard: true })}
        >
          Learn
        </SettingButton>
      </div>

      <div role="group" aria-label="Words per session" className="flex items-center">
        {SESSION_LENGTHS.map((length) => (
          <SettingButton
            key={length}
            isActive={length === wordsPerSession}
            onClick={() => updatePreferences({ wordsPerSession: length })}
          >
            {length}
          </SettingButton>
        ))}
        <span className="text-base-content/50 ml-1 text-xs">words</span>
      </div>

      <div role="group" aria-label="Text" className="flex items-center">
        <SettingButton
          isActive={usePunctuation}
          title="Capital letters, commas, periods and quotes"
          onClick={() => updatePreferences({ usePunctuation: !usePunctuation })}
        >
          Punctuation
        </SettingButton>
        <SettingButton
          isActive={useNumbers}
          title="Numbers between the words"
          onClick={() => updatePreferences({ useNumbers: !useNumbers })}
        >
          Numbers
        </SettingButton>
        <SettingButton
          isActive={useSymbols}
          title="Brackets, operators and other symbols from code"
          onClick={() => updatePreferences({ useSymbols: !useSymbols })}
        >
          Symbols
        </SettingButton>
      </div>

      <SettingButton
        isActive={stopsOnTypo}
        title="Wait for the right key after a typo"
        onClick={() =>
          updatePreferences({ errorMode: stopsOnTypo ? "continue" : "stop" })
        }
      >
        Stop on typo
      </SettingButton>

      <div role="group" aria-label="Keyboard" className="flex items-center">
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
    </div>
  );
};

interface ISettingButtonProps {
  isActive: boolean;
  title?: string;
  onClick: () => void;
  children: ReactNode;
}

const SettingButton: FC<ISettingButtonProps> = ({
  isActive,
  title,
  onClick,
  children,
}) => (
  <button
    type="button"
    aria-pressed={isActive}
    title={title}
    className={clsx(
      "btn btn-ghost btn-xs font-normal",
      isActive ? "text-primary" : "text-base-content/50",
    )}
    /* Keep the focus where it is: a focused button would react to the space bar. */
    onMouseDown={(e) => e.preventDefault()}
    onClick={onClick}
  >
    {children}
  </button>
);
