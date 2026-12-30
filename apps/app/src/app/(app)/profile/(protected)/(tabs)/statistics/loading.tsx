import type { FC } from "react";

import { AggregateNgramsCardSkeleton } from "@/components/AggregateNgramsCard";
import { AggregateStatsCardSkeleton } from "@/components/AggregateStatsCard";
import { ProgressCardSkeleton } from "@/components/ProgressCard";
import { SpeedVsAccuracyCardSkeleton } from "@/components/SpeedVsAccuracyCard";
import { GoalsCardSkeleton } from "@/containers/GoalsCard";
import { PreferencesCardSkeleton } from "@/containers/PreferencesCard";
import { StreakCardSkeleton } from "@/containers/StreakCard";

const StatisticsLoading: FC = () => (
  <div className="flex flex-col gap-4 py-4 lg:gap-8 lg:py-8">
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-8">
      <GoalsCardSkeleton />
      <PreferencesCardSkeleton />
    </div>
    <StreakCardSkeleton />
    <AggregateStatsCardSkeleton />
    <ProgressCardSkeleton />
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-8">
      <AggregateNgramsCardSkeleton />
      <SpeedVsAccuracyCardSkeleton />
    </div>
  </div>
);

export default StatisticsLoading;
