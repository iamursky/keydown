"use client";

import type { FC } from "react";

import { useMemo } from "react";
import { IconKeyboard } from "@tabler/icons-react";

import { Card } from "@/components/Card";
import { KeyHeatmap } from "@/components/KeyHeatmap";
import { KeyboardLayoutSelect } from "@/containers/KeyboardLayoutSelect";
import { usePreferences } from "@/hooks/usePreferences";

interface INgram {
  ngram: string;
}

interface IKeyHeatmapCardProps {
  ngrams: INgram[];
}

export const KeyHeatmapCard: FC<IKeyHeatmapCardProps> = ({ ngrams }) => {
  const { preferences } = usePreferences();

  const keyData = useMemo(() => {
    const counts: Record<string, number> = {};

    for (const { ngram } of ngrams) {
      const char = ngram[ngram.length - 1].toLowerCase();
      if (/[a-z]/.test(char)) {
        counts[char] = (counts[char] ?? 0) + 1;
      }
    }

    return counts;
  }, [ngrams]);

  return (
    <Card
      icon={IconKeyboard}
      title={
        <span className="flex items-baseline gap-2">
          Key Heatmap
          <span className="text-base-content/50 text-xs font-normal tracking-normal normal-case">
            This session
          </span>
        </span>
      }
      action={<KeyboardLayoutSelect />}
    >
      <KeyHeatmap data={keyData} layout={preferences.keyboardLayout} />
    </Card>
  );
};
