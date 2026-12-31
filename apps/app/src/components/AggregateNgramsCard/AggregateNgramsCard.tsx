"use client";

import type { INgramBar } from "@/components/NgramBars";
import type { FC } from "react";

import { IconTarget } from "@tabler/icons-react";

import { Card } from "@/components/Card";
import { NgramBars, NgramBarsSkeleton } from "@/components/NgramBars";

interface IAggregateNgramsCardProps {
  loading?: boolean;
  ngrams: INgramBar[];
  periodLabel: string;
}

export const AggregateNgramsCard: FC<IAggregateNgramsCardProps> = ({
  loading = false,
  ngrams,
  periodLabel,
}) => (
  <Card
    icon={IconTarget}
    title="Mistakes"
    action={<span className="text-base-content/65 text-sm">{periodLabel}</span>}
  >
    {loading ? (
      <NgramBarsSkeleton />
    ) : ngrams.length > 0 ? (
      <NgramBars items={ngrams} color="error" />
    ) : (
      <p className="text-base-content/65">No mistakes in this period.</p>
    )}
  </Card>
);
