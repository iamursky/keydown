"use client";

import type { FC } from "react";

import { useMemo } from "react";
import { IconTarget } from "@tabler/icons-react";

import { Card } from "@/components/Card";
import { NgramBars } from "@/components/NgramBars";

interface INgram {
  ngram: string;
}

interface INgramsCardProps {
  ngrams: INgram[];
}

export const NgramsCard: FC<INgramsCardProps> = ({ ngrams }) => {
  const items = useMemo(() => {
    const counts = new Map<string, number>();

    for (const { ngram } of ngrams) counts.set(ngram, (counts.get(ngram) ?? 0) + 1);

    return Array.from(counts, ([ngram, value]) => ({ ngram, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, TOP_N);
  }, [ngrams]);

  return (
    <Card icon={IconTarget} title="Mistakes">
      {items.length > 0 ? (
        <>
          <NgramBars items={items} color="error" />
          <p className="text-base-content/65 text-sm">
            Combinations you mistyped. The next text has more of them.
          </p>
        </>
      ) : (
        <p className="text-base-content/65">No mistakes in this session.</p>
      )}
    </Card>
  );
};

const TOP_N = 8;
