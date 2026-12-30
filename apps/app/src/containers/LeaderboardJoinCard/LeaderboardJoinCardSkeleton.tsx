import type { FC } from "react";

import { IconEye, IconUserStar } from "@tabler/icons-react";

import { Card } from "@/components/Card";
import { MenuSkeleton } from "@/components/Menu";

export const LeaderboardJoinCardSkeleton: FC = () => (
  <Card icon={IconUserStar} title="Leaderboard">
    <MenuSkeleton items={[{ label: "Show me on the leaderboard", icon: IconEye }]} />
    <p className="skeleton text-sm text-transparent">
      Everyone can see the leaderboard. It shows your name, speed, and number of sessions.
    </p>
  </Card>
);
