import type { FC } from "react";

import { IconHourglass } from "@tabler/icons-react";

import { Card } from "@/components/Card";

import { SlowNgramsCardTitle } from "./SlowNgramsCardTitle";

interface ISlowNgram {
  ngram: string;
  ms: number;
}

interface ISlowNgramsCardProps {
  ngrams: ISlowNgram[];
}

export const SlowNgramsCard: FC<ISlowNgramsCardProps> = ({ ngrams }) => {
  if (ngrams.length === 0) return null;

  const slowestMs = Math.max(...ngrams.map(({ ms }) => ms));

  return (
    <Card icon={IconHourglass} title={<SlowNgramsCardTitle />}>
      <ul className="flex flex-col gap-3">
        {ngrams.map(({ ngram, ms }) => (
          <li key={ngram} className="flex items-center gap-3">
            <span className="w-10 shrink-0">{Array.from(ngram).join("→")}</span>
            <progress
              className="progress progress-warning h-2 flex-1"
              value={ms}
              max={slowestMs}
            />
            <span className="text-base-content/50 w-16 text-right text-sm">{ms} ms</span>
          </li>
        ))}
      </ul>
      <p className="text-base-content/50 text-xs">
        Pairs you type correctly but slowly. The next text has more of them.
      </p>
    </Card>
  );
};
