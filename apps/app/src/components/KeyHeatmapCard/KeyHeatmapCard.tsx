"use client";

import type { TKeyboardLayout } from "@/components/KeyHeatmap";
import type { FC } from "react";

import { useMemo } from "react";
import { IconKeyboard } from "@tabler/icons-react";

import { Card } from "@/components/Card";
import { KeyHeatmap } from "@/components/KeyHeatmap";
import { KEYBOARD_LAYOUT_KEY } from "@/constants/storage";
import { useLocalState } from "@/hooks/useLocalState";

interface INgram {
  ngram: string;
}

interface IKeyHeatmapCardProps {
  ngrams: INgram[];
}

export const KeyHeatmapCard: FC<IKeyHeatmapCardProps> = ({ ngrams }) => {
  const [layout, setLayout] = useLocalState<TKeyboardLayout>(
    KEYBOARD_LAYOUT_KEY,
    "qwerty",
  );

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
      action={
        <select
          value={layout}
          onChange={(e) => setLayout(e.target.value as TKeyboardLayout)}
          className="select select-outline select-xs h-5 w-28 font-normal tracking-normal normal-case"
        >
          {LAYOUT_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      }
    >
      <KeyHeatmap data={keyData} layout={layout} />
    </Card>
  );
};

const LAYOUT_OPTIONS: { value: TKeyboardLayout; label: string }[] = [
  { value: "qwerty", label: "QWERTY" },
  { value: "colemak", label: "Colemak" },
  { value: "colemak-dh", label: "Colemak-DH" },
  { value: "dvorak", label: "Dvorak" },
  { value: "workman", label: "Workman" },
];
