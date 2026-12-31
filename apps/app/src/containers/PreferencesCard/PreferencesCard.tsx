"use client";

import type { FC } from "react";

import {
  IconAdjustmentsHorizontalFilled,
  IconHandStop,
  IconList,
  IconScanLetterA,
  IconTypography,
} from "@tabler/icons-react";

import { Card } from "@/components/Card";
import { type IMenuItem, Menu } from "@/components/Menu";
import { Range } from "@/components/Range";
import {
  WORD_FREQUENCY_MAX,
  WORD_FREQUENCY_MIN,
  WORD_FREQUENCY_STEP,
  WORDS_PER_SESSION_MAX,
  WORDS_PER_SESSION_MIN,
  WORDS_PER_SESSION_STEP,
} from "@/constants/profile";
import { usePreferences } from "@/hooks/usePreferences";
import { useServerState } from "@/hooks/useServerState";

export const PreferencesCard: FC = () => {
  const { preferences, updatePreferences } = usePreferences();

  const [wordFrequency, setWordFrequency] = useServerState<number>(
    preferences.wordFrequency,
    (wordFrequency) => updatePreferences({ wordFrequency }),
  );

  const [wordsPerSession, setWordsPerSession] = useServerState<number>(
    preferences.wordsPerSession,
    (wordsPerSession) => updatePreferences({ wordsPerSession }),
  );

  const checkedItems = [
    ...(preferences.highlightErrors ? ["highlight_errors"] : []),
    ...(preferences.errorMode === "stop" ? ["stop_on_typo"] : []),
  ];

  const handleMenuChange = (item: IMenuItem, checked: boolean) => {
    if (item.id === "highlight_errors") {
      updatePreferences({ preferHighlightErrors: checked });
    }

    if (item.id === "stop_on_typo") {
      updatePreferences({ errorMode: checked ? "stop" : "continue" });
    }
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

      <Menu items={MENU_ITEMS} checkedItems={checkedItems} onChange={handleMenuChange} />
    </Card>
  );
};

const MENU_ITEMS: IMenuItem[] = [
  {
    id: "highlight_errors",
    label: "Highlight errors",
    icon: IconScanLetterA,
  },
  {
    id: "stop_on_typo",
    label: "Stop on typo",
    icon: IconHandStop,
  },
];
