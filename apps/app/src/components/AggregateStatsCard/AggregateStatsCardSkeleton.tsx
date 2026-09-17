import type { FC, ReactNode } from "react";

import { IconGauge, IconHash, IconPercentage, IconTypography } from "@tabler/icons-react";

import { Stats } from "@/components/Stats";

const progressDescription: ReactNode = (
  <div className="stat-desc mt-1 flex flex-col gap-1">
    <progress className="progress progress-accent h-1" value={0} max={100} />
    <span className="text-base-content/50 text-xs">
      goal <span className="skeleton inline-block h-3 w-6 align-middle" />
    </span>
  </div>
);

export const AggregateStatsCardSkeleton: FC = () => (
  <Stats
    loading
    stats={[
      {
        label: "WPM",
        icon: IconGauge,
        value: 80,
        description: progressDescription,
      },
      {
        label: "Accuracy",
        icon: IconPercentage,
        value: "98.8%",
        description: progressDescription,
      },
      {
        label: "Sessions",
        icon: IconHash,
        value: 42,
      },
      {
        label: "Words",
        icon: IconTypography,
        value: 1250,
      },
    ]}
  />
);
