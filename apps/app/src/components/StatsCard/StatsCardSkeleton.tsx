import type { FC } from "react";

import {
  IconAlertTriangle,
  IconGauge,
  IconPercentage,
  IconTypography,
} from "@tabler/icons-react";

import { GoalProgressSkeleton } from "@/components/GoalProgress";
import { Stats } from "@/components/Stats";

export const StatsCardSkeleton: FC = () => (
  <Stats
    loading
    stats={[
      {
        label: "Words per minute",
        isMain: true,
        icon: IconGauge,
        value: 40,
        description: <GoalProgressSkeleton />,
      },
      {
        label: "Accuracy",
        icon: IconPercentage,
        value: "98.8%",
        description: <GoalProgressSkeleton />,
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
