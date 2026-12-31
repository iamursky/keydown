"use client";

import type { FC } from "react";

import { clsx } from "clsx";
import { IconFlame } from "@tabler/icons-react";

import { useUserProfile } from "@/api/getUserProfile";
import { useToday } from "@/hooks/useToday";
import { formatDays } from "@/utils/formatDays";
import { getStreakStatus } from "@/utils/streakStatus";

/** Shows a live streak. Dimmed until today's session is done. */
export const StreakBadge: FC = () => {
  const userProfile = useUserProfile();
  const today = useToday();

  const { current, isDoneToday } = getStreakStatus(userProfile.data?.streak, today);

  if (current === 0) return null;

  const label = `Streak: ${formatDays(current)}${isDoneToday ? "" : ", not done today yet"}`;

  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className={clsx("flex items-center gap-1 font-bold", {
        "text-primary": isDoneToday,
        "text-base-content/65": !isDoneToday,
      })}
    >
      <IconFlame size={20} aria-hidden="true" />
      {current}
    </span>
  );
};
