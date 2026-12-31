import type { FC } from "react";

import {
  IconAlertTriangle,
  IconGauge,
  IconPercentage,
  IconTypography,
} from "@tabler/icons-react";

import { GoalProgress } from "@/components/GoalProgress";
import { Stats } from "@/components/Stats";

interface IStatsCardProps {
  loading?: boolean;
  wpm: number;
  accuracy: number;
  totalWords: number;
  errors: number;
  wpmGoal?: number;
  accuracyGoal?: number;
}

export const StatsCard: FC<IStatsCardProps> = ({
  loading = false,
  wpm,
  accuracy,
  totalWords,
  errors,
  wpmGoal,
  accuracyGoal,
}) => (
  <Stats
    loading={loading}
    stats={[
      {
        label: "Words per minute",
        isMain: true,
        icon: IconGauge,
        value: Math.round(wpm),
        description: wpmGoal !== undefined && <GoalProgress value={wpm} goal={wpmGoal} />,
      },
      {
        label: "Accuracy",
        icon: IconPercentage,
        value: `${Math.floor(accuracy)}%`,
        description: accuracyGoal !== undefined && (
          <GoalProgress value={accuracy} goal={accuracyGoal} unit="%" />
        ),
      },
      {
        label: "Errors",
        value: errors.toLocaleString(),
        icon: IconAlertTriangle,
        color: "error",
      },
      {
        label: "Words",
        value: totalWords.toLocaleString(),
        icon: IconTypography,
      },
    ]}
  />
);
