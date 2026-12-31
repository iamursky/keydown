import type { FC } from "react";

import { AggregateNgramsCardSkeleton } from "@/components/AggregateNgramsCard";
import { AggregateStatsCardSkeleton } from "@/components/AggregateStatsCard";
import { ProgressCardSkeleton } from "@/components/ProgressCard";
import { SpeedVsAccuracyCardSkeleton } from "@/components/SpeedVsAccuracyCard";
import { GoalsCardSkeleton } from "@/containers/GoalsCard";
import { PreferencesCardSkeleton } from "@/containers/PreferencesCard";
import { StreakCardSkeleton } from "@/containers/StreakCard";

const StatisticsLoading: FC = () => (
  <div className="flex flex-col gap-4 py-4 md:gap-5 md:py-5">
    <AggregateStatsCardSkeleton />
    <ProgressCardSkeleton />
    <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-2">
      <AggregateNgramsCardSkeleton />
      <SpeedVsAccuracyCardSkeleton />
    </div>
    <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-2">
      <GoalsCardSkeleton />
      <PreferencesCardSkeleton />
    </div>
    <StreakCardSkeleton />
  </div>
);

export default StatisticsLoading;
