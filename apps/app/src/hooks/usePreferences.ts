import type { TUpdateProfile } from "@/types/profile";
import type { TErrorMode } from "@keydown/schemas";

import { useCallback, useMemo, useSyncExternalStore } from "react";

import { useUserProfile } from "@/api/getUserProfile";
import { useUpdateProfile } from "@/api/updateProfile";
import {
  DEFAULT_ACCURACY_GOAL,
  DEFAULT_ERROR_MODE,
  DEFAULT_HIGHLIGHT_ERRORS,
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
