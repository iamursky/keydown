import type { FC } from "react";

import { IconHourglass } from "@tabler/icons-react";

import { Card } from "@/components/Card";

import { SlowNgramsCardTitle } from "./SlowNgramsCardTitle";

export const SlowNgramsCardSkeleton: FC = () => (
  <Card icon={IconHourglass} title={<SlowNgramsCardTitle />}>
    <ul className="flex flex-col gap-3">
      {[0, 1, 2].map((i) => (
        <li key={i} className="skeleton h-6" />
      ))}
    </ul>
  </Card>
);
