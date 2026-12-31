import type { FC } from "react";

import { IconFlame, IconTrophy } from "@tabler/icons-react";

import { Stats } from "@/components/Stats";

export const StreakCardSkeleton: FC = () => (
  <Stats
    loading
    stats={[
      {
        label: "Streak",
        value: "5 days",
        icon: IconFlame,
        description: (
          <p className="skeleton mt-2 w-fit text-sm text-transparent">
            Finish one session today to keep it.
          </p>
        ),
      },
      {
        label: "Longest streak",
        value: "12 days",
        icon: IconTrophy,
      },
    ]}
  />
);
