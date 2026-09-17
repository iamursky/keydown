import type { FC, ReactNode } from "react";

import {
  IconAlertTriangle,
  IconGauge,
  IconPercentage,
  IconTypography,
} from "@tabler/icons-react";

import { Stats } from "@/components/Stats";

const progressDescription: ReactNode = (
  <div className="stat-desc mt-1 flex flex-col gap-1">
    <progress className="progress progress-accent h-1" value={0} max={100} />
    <span className="text-base-content/50">
      goal <span className="skeleton text-transparent">100</span>
    </span>
  </div>
);

export const StatsCardSkeleton: FC = () => (
  <Stats
    loading
    stats={[
      {
        label: "WPM",
        icon: IconGauge,
        value: 40,
        description: progressDescription,
      },
      {
        label: "Accuracy",
        icon: IconPercentage,
        value: "98.8%",
        description: progressDescription,
      },
      {
        label: "Errors",
        icon: IconAlertTriangle,
        value: 2,
      },
      {
        label: "Words",
        icon: IconTypography,
        value: 250,
      },
    ]}
  />
);
