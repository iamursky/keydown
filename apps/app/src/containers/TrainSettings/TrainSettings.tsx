"use client";

import type { FC, ReactNode } from "react";

import { clsx } from "clsx";

import { SESSION_LENGTHS } from "@/constants/profile";
import { usePreferences } from "@/hooks/usePreferences";

/** The settings people change between sessions, right above the text. */
export const TrainSettings: FC = () => {
  const { preferences, updatePreferences } = usePreferences();
  const { errorMode, wordsPerSession } = preferences;

  const stopsOnTypo = errorMode === "stop";

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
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

      <SettingButton
        isActive={stopsOnTypo}
        title="Wait for the right key after a typo"
        onClick={() =>
          updatePreferences({ errorMode: stopsOnTypo ? "continue" : "stop" })
        }
      >
        Stop on typo
      </SettingButton>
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
