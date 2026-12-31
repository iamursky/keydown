"use client";

import type { FC } from "react";

import { CodeLanguageSchema } from "@keydown/schemas";

import { SettingButton } from "@/components/SettingButton";
import { CODE_LANGUAGE_NAMES } from "@/constants/codeSnippets";
import { SESSION_LENGTHS } from "@/constants/profile";
import { BookSettings } from "@/containers/BookSettings";
import { CustomTextSettings } from "@/containers/CustomTextSettings";
import { usePreferences } from "@/hooks/usePreferences";

/** The settings people change between sessions, right above the text. */
export const TrainSettings: FC = () => {
  const { preferences, updatePreferences } = usePreferences();
  const {
    codeLanguage,
    errorMode,
    practiceMode,
    useNumbers,
    usePunctuation,
    useSymbols,
    wordsPerSession,
  } = preferences;

  const stopsOnTypo = errorMode === "stop";

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1">
      {practiceMode === "books" && <BookSettings />}
      {practiceMode === "custom" && <CustomTextSettings />}
      {practiceMode === "code" && (
        <div
          role="group"
          aria-label="Language"
          className="flex flex-wrap items-center justify-center gap-1"
        >
          {CodeLanguageSchema.options.map((language) => (
            <SettingButton
              key={language}
              isActive={language === codeLanguage}
              onClick={() => updatePreferences({ codeLanguage: language })}
            >
              {CODE_LANGUAGE_NAMES[language]}
            </SettingButton>
          ))}
        </div>
      )}

      <div
        role="group"
        aria-label="Words per session"
        className="flex flex-wrap items-center justify-center gap-1"
      >
        {SESSION_LENGTHS.map((length) => (
          <SettingButton
            key={length}
            isActive={length === wordsPerSession}
            onClick={() => updatePreferences({ wordsPerSession: length })}
          >
            {length}
          </SettingButton>
        ))}
        <span className="text-base-content/65 ml-1 text-sm">words</span>
      </div>

      {(practiceMode === "words" || practiceMode === "learn") && (
        <div
          role="group"
          aria-label="Text"
          className="flex flex-wrap items-center justify-center gap-1"
        >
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
      )}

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
