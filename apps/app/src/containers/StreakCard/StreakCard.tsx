"use client";

import type { IStreakStatus } from "@/utils/streakStatus";
import type { FC } from "react";

import { IconFlame, IconTrophy } from "@tabler/icons-react";

import { useUserProfile } from "@/api/getUserProfile";
import { Stats } from "@/components/Stats";
import { useAuth } from "@/contexts/auth";
import { useToday } from "@/hooks/useToday";
import { formatDays } from "@/utils/formatDays";
import { getStreakStatus } from "@/utils/streakStatus";

import { StreakCardSkeleton } from "./StreakCardSkeleton";

export const StreakCard: FC = () => {
  const { user } = useAuth();
  const userProfile = useUserProfile();
  const today = useToday();

  if (!user) return null;

  if (userProfile.isPending) return <StreakCardSkeleton />;

  const status = getStreakStatus(userProfile.data?.streak, today);

  return (
    <Stats
      stats={[
        {
          label: "Streak",
          value: formatDays(status.current),
          icon: IconFlame,
          description: (
            <p className="stat-desc text-base-content/50 mt-1 text-xs whitespace-normal">
              {getHint(status)}
            </p>
          ),
        },
        {
          label: "Longest streak",
          value: formatDays(status.longest),
          icon: IconTrophy,
        },
      ]}
    />
  );
};

function getHint({ current, isDoneToday }: IStreakStatus): string {
  if (isDoneToday) return "Done for today. Come back tomorrow.";

  if (current > 0) return "Finish one session today to keep it.";

  return "Finish one session to start a streak.";
}
