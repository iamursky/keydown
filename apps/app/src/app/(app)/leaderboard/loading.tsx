import type { FC } from "react";

import { LeaderboardCardSkeleton } from "@/containers/LeaderboardCard";
import { LeaderboardJoinCardSkeleton } from "@/containers/LeaderboardJoinCard";

const LeaderboardLoading: FC = () => (
  <>
    <LeaderboardJoinCardSkeleton />
    <LeaderboardCardSkeleton />
  </>
);

export default LeaderboardLoading;
