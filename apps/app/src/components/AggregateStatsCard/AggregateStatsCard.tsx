import type { FC } from "react";

import { IconGauge, IconHash, IconPercentage, IconTypography } from "@tabler/icons-react";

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
        label: "WPM",
        value: wpm,
        icon: IconGauge,
        description: (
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
        value: `${accuracy}%`,
        icon: IconPercentage,
        description: (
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
