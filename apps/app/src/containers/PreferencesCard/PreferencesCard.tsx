"use client";

import type { TUpdateProfile } from "@/types/profile";
import type { FC } from "react";

import {
  IconAdjustmentsHorizontalFilled,
  IconList,
  IconScanLetterA,
  IconTypography,
} from "@tabler/icons-react";

import { useUserProfile } from "@/api/getUserProfile";
import { useUpdateProfile } from "@/api/updateProfile";
import { Card } from "@/components/Card";
import { type IMenuItem, Menu } from "@/components/Menu";
import { Range } from "@/components/Range";
import {
  DEFAULT_HIGHLIGHT_ERRORS,
  DEFAULT_WORD_FREQUENCY,
  DEFAULT_WORDS_PER_SESSION,
  WORD_FREQUENCY_MAX,
  WORD_FREQUENCY_MIN,
  WORD_FREQUENCY_STEP,
  WORDS_PER_SESSION_MAX,
  WORDS_PER_SESSION_MIN,
  WORDS_PER_SESSION_STEP,
} from "@/constants/profile";
import { useAuth } from "@/contexts/auth";
import { useServerState } from "@/hooks/useServerState";

export const PreferencesCard: FC = () => {
  const userProfile = useUserProfile();
  const updateUserProfile = useUpdateProfile();
  const { user } = useAuth();

  // Anonymous visitors (e.g. on a session result page) have no profile to save to.
  const saveProfile = (data: TUpdateProfile) => {
    if (user) updateUserProfile.mutate(data);
  };

  const [wordFrequency, setWordFrequency] = useServerState<number>(
    userProfile.data?.wordFrequency,
    DEFAULT_WORD_FREQUENCY,
    (wordFrequency) => saveProfile({ wordFrequency }),
  );

  const [wordsPerSession, setWordsPerSession] = useServerState<number>(
    userProfile.data?.wordsPerSession,
    DEFAULT_WORDS_PER_SESSION,
    (wordsPerSession) => saveProfile({ wordsPerSession }),
  );

  const [highlightErrors, setHighlightErrors] = useServerState<boolean>(
    userProfile.data?.preferHighlightErrors,
    DEFAULT_HIGHLIGHT_ERRORS,
    (preferHighlightErrors) => saveProfile({ preferHighlightErrors }),
  );

  const menuCheckedItems = highlightErrors ? ["highlight_errors"] : [];

  const handleMenuChange = (item: IMenuItem, checked: boolean) => {
    if (item.id === "highlight_errors") setHighlightErrors(checked);
  };

  return (
    <Card icon={IconAdjustmentsHorizontalFilled} title="Preferences">
      <Range
        icon={IconTypography}
        label="Words"
        minLabel="Rare"
        maxLabel="Common"
        min={WORD_FREQUENCY_MIN}
        max={WORD_FREQUENCY_MAX}
        step={WORD_FREQUENCY_STEP}
        value={wordFrequency}
        onChange={(e) => setWordFrequency(Number(e.target.value))}
      />

      <Range
        showValue
        icon={IconList}
        label="Words per session"
        minLabel={String(WORDS_PER_SESSION_MIN)}
        maxLabel={String(WORDS_PER_SESSION_MAX)}
        min={WORDS_PER_SESSION_MIN}
        max={WORDS_PER_SESSION_MAX}
        step={WORDS_PER_SESSION_STEP}
        value={wordsPerSession}
        onChange={(e) => setWordsPerSession(Number(e.target.value))}
      />

      <Menu
        items={MENU_ITEMS}
        checkedItems={menuCheckedItems}
        onChange={handleMenuChange}
      />
    </Card>
  );
};

const MENU_ITEMS: IMenuItem[] = [
  {
    id: "highlight_errors",
    label: "Highlight errors",
    icon: IconScanLetterA,
  },
];
