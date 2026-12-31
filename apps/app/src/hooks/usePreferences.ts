import type { TUpdateProfile } from "@/types/profile";
import type {
  TBookId,
  TCodeLanguage,
  TErrorMode,
  TKeyboardLayout,
  TKeyboardShape,
  TLearning,
  TPracticeMode,
  TReading,
} from "@keydown/schemas";

import { useCallback, useMemo, useSyncExternalStore } from "react";

import { useUserProfile } from "@/api/getUserProfile";
import { useUpdateProfile } from "@/api/updateProfile";
import {
  DEFAULT_ACCURACY_GOAL,
  DEFAULT_BOOK_ID,
  DEFAULT_CODE_LANGUAGE,
  DEFAULT_ERROR_MODE,
  DEFAULT_HIGHLIGHT_ERRORS,
  DEFAULT_KEYBOARD_LAYOUT,
  DEFAULT_KEYBOARD_SHAPE,
  DEFAULT_PRACTICE_MODE,
  DEFAULT_SHOW_KEYBOARD,
  DEFAULT_WORD_FREQUENCY,
  DEFAULT_WORDS_PER_SESSION,
  DEFAULT_WPM_GOAL,
} from "@/constants/profile";
import { useAuth } from "@/contexts/auth";
import {
  getGuestPreferencesSnapshot,
  parseGuestPreferences,
  subscribeToGuestPreferences,
  updateGuestPreferences,
} from "@/utils/guestPreferences";

interface IPreferences {
  wpmGoal: number;
  accuracyGoal: number;
  wordFrequency: number;
  wordsPerSession: number;
  highlightErrors: boolean;
  errorMode: TErrorMode;
  usePunctuation: boolean;
  useNumbers: boolean;
  useSymbols: boolean;
  practiceMode: TPracticeMode;
  keyboardLayout: TKeyboardLayout;
  keyboardShape: TKeyboardShape;
  showKeyboard: boolean;
  learning: TLearning;
  bookId: TBookId;
  reading: TReading;
  codeLanguage: TCodeLanguage;
}

interface IUsePreferences {
  preferences: IPreferences;
  updatePreferences: (changes: TUpdateProfile) => void;
}

/** The practice settings: from the profile, or from the browser for guests. */
export function usePreferences(): IUsePreferences {
  const { user } = useAuth();
  const userProfile = useUserProfile();
  const { mutate } = useUpdateProfile();

  const guestSnapshot = useSyncExternalStore(
    subscribeToGuestPreferences,
    getGuestPreferencesSnapshot,
    () => "",
  );

  const preferences = useMemo<IPreferences>(() => {
    const saved = user ? userProfile.data : parseGuestPreferences(guestSnapshot);

    return {
      wpmGoal: saved?.wpmGoal ?? DEFAULT_WPM_GOAL,
      accuracyGoal: saved?.accuracyGoal ?? DEFAULT_ACCURACY_GOAL,
      wordFrequency: saved?.wordFrequency ?? DEFAULT_WORD_FREQUENCY,
      wordsPerSession: saved?.wordsPerSession ?? DEFAULT_WORDS_PER_SESSION,
      highlightErrors: saved?.preferHighlightErrors ?? DEFAULT_HIGHLIGHT_ERRORS,
      errorMode: saved?.errorMode ?? DEFAULT_ERROR_MODE,
      usePunctuation: saved?.usePunctuation ?? false,
      useNumbers: saved?.useNumbers ?? false,
      useSymbols: saved?.useSymbols ?? false,
      practiceMode: saved?.practiceMode ?? DEFAULT_PRACTICE_MODE,
      keyboardLayout: saved?.keyboardLayout ?? DEFAULT_KEYBOARD_LAYOUT,
      keyboardShape: saved?.keyboardShape ?? DEFAULT_KEYBOARD_SHAPE,
      showKeyboard: saved?.showKeyboard ?? DEFAULT_SHOW_KEYBOARD,
      learning: saved?.learning ?? NO_PROGRESS,
      bookId: saved?.bookId ?? DEFAULT_BOOK_ID,
      reading: saved?.reading ?? NOT_READING,
      codeLanguage: saved?.codeLanguage ?? DEFAULT_CODE_LANGUAGE,
    };
  }, [user, userProfile.data, guestSnapshot]);

  const updatePreferences = useCallback(
    (changes: TUpdateProfile) => {
      if (user) mutate(changes);
      else updateGuestPreferences(changes);
    },
    [user, mutate],
  );

  return { preferences, updatePreferences };
}

/* One object for everyone, so that effects don't see a change on every render. */
const NO_PROGRESS: TLearning = {};
const NOT_READING: TReading = {};
