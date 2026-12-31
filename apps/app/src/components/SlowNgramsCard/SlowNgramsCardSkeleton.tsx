import type { FC } from "react";

import { IconHourglass } from "@tabler/icons-react";

import { Card } from "@/components/Card";
import { NgramBarsSkeleton } from "@/components/NgramBars";

export const SlowNgramsCardSkeleton: FC = () => (
  <Card icon={IconHourglass} title="Slow combinations">
    <NgramBarsSkeleton />
  </Card>
);
