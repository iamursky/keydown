import type { FC } from "react";

import {
  IconAlertTriangle,
  IconGauge,
  IconPercentage,
  IconTypography,
} from "@tabler/icons-react";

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
        label: "Words",
        value: totalWords.toLocaleString(),
        icon: IconTypography,
      },
      {
        label: "WPM",
        icon: IconGauge,
        value: Math.round(wpm),
        description: wpmGoal !== undefined && (
          <div className="stat-desc mt-1 flex flex-col gap-1">
            <progress
              className="progress progress-accent h-1"
              value={Math.min(100, (wpm / wpmGoal) * 100)}
              max={100}
            />
            <span className="text-base-content/50 text-xs">goal {wpmGoal}</span>
          </div>
        ),
      },
      {
        label: "Accuracy",
        icon: IconPercentage,
        value: `${Math.floor(accuracy)}%`,
        description: accuracyGoal !== undefined && (
          <div className="stat-desc mt-1 flex flex-col gap-1">
            <progress
              className="progress progress-accent h-1"
              value={Math.min(100, (accuracy / accuracyGoal) * 100)}
              max={100}
            />
            <span className="text-base-content/50 text-xs">goal {accuracyGoal}%</span>
          </div>
        ),
      },
      {
        label: "Errors",
        value: errors.toLocaleString(),
        icon: IconAlertTriangle,
        color: "error",
      },
    ]}
  />
);
