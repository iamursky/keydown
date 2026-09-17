import type { FC } from "react";

import { IconActivity } from "@tabler/icons-react";

import { Card } from "@/components/Card";
import { PerformanceChartSkeleton } from "@/components/PerformanceChart";

export const PerformanceCardSkeleton: FC = () => (
  <Card icon={IconActivity} title="Performance">
    <PerformanceChartSkeleton />
  </Card>
);
