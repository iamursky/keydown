import type { FC } from "react";

import { IconTarget } from "@tabler/icons-react";

import { Card } from "@/components/Card";
import { NgramBarsSkeleton } from "@/components/NgramBars";

export const NgramsCardSkeleton: FC = () => (
  <Card icon={IconTarget} title="Mistakes">
    <NgramBarsSkeleton />
  </Card>
);
