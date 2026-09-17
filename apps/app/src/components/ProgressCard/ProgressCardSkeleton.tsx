import type { FC } from "react";

import { IconChartBar } from "@tabler/icons-react";

import { Card } from "@/components/Card";
import { PeriodChartSkeleton } from "@/components/PeriodChart";

export const ProgressCardSkeleton: FC = () => (
  <Card
    icon={IconChartBar}
    title={
      <div className="flex items-center gap-1">
        <span className="skeleton inline-block h-3 w-14" />
        <span>progress</span>
      </div>
    }
  >
    <PeriodChartSkeleton />
  </Card>
);
