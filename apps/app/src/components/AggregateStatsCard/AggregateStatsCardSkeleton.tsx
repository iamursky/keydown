import type { FC } from "react";

import { IconGauge, IconHash, IconPercentage, IconTypography } from "@tabler/icons-react";

import { GoalProgressSkeleton } from "@/components/GoalProgress";
import { Stats } from "@/components/Stats";

export const AggregateStatsCardSkeleton: FC = () => (
  <Stats
    loading
    stats={[
      {
        label: "Words per minute",
        isMain: true,
        icon: IconGauge,
        value: 80,
        description: <GoalProgressSkeleton />,
      },
      {
        label: "Accuracy",
        icon: IconPercentage,
        value: "98.8%",
        description: <GoalProgressSkeleton />,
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
