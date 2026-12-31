import type { FC } from "react";

import { IconGauge, IconHash, IconPercentage, IconTypography } from "@tabler/icons-react";

import { GoalProgress } from "@/components/GoalProgress";
import { Stats } from "@/components/Stats";

interface IAggregateStatsCardProps {
  loading?: boolean;
  wpm: number;
  accuracy: number;
  sessions: number;
  words: number;
  wpmGoal: number;
  accuracyGoal: number;
}

export const AggregateStatsCard: FC<IAggregateStatsCardProps> = ({
  loading = false,
  wpm,
  accuracy,
  sessions,
  words,
  wpmGoal,
  accuracyGoal,
}) => (
  <Stats
    loading={loading}
    stats={[
      {
        label: "Words per minute",
        isMain: true,
        value: wpm,
        icon: IconGauge,
        description: <GoalProgress value={wpm} goal={wpmGoal} />,
      },
      {
        label: "Accuracy",
        value: `${accuracy}%`,
        icon: IconPercentage,
        description: <GoalProgress value={accuracy} goal={accuracyGoal} unit="%" />,
      },
      {
        label: "Sessions",
        value: sessions.toLocaleString(),
        icon: IconHash,
      },
      {
        label: "Words",
        value: words.toLocaleString(),
        icon: IconTypography,
      },
    ]}
  />
);
