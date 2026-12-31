import type { FC } from "react";

import { IconHourglass } from "@tabler/icons-react";

import { Card } from "@/components/Card";
import { NgramBars } from "@/components/NgramBars";

interface ISlowNgram {
  ngram: string;
  ms: number;
}

interface ISlowNgramsCardProps {
  ngrams: ISlowNgram[];
}

export const SlowNgramsCard: FC<ISlowNgramsCardProps> = ({ ngrams }) => {
  if (ngrams.length === 0) return null;

  return (
    <Card icon={IconHourglass} title="Slow combinations">
      <NgramBars
        items={ngrams.map(({ ngram, ms }) => ({ ngram, value: ms }))}
        color="warning"
        unit=" ms"
      />
      <p className="text-base-content/65 text-sm">
        Pairs you type correctly but slowly. The next text has more of them.
      </p>
    </Card>
  );
};
