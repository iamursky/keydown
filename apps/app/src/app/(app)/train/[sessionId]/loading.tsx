import type { FC } from "react";

import { KeyHeatmapCardSkeleton } from "@/components/KeyHeatmapCard";
import { LegalFooter } from "@/components/LegalFooter";
import { NgramsCardSkeleton } from "@/components/NgramsCard";
import { PerformanceCardSkeleton } from "@/components/PerformanceCard";
import { SlowNgramsCardSkeleton } from "@/components/SlowNgramsCard";
import { StatsCardSkeleton } from "@/components/StatsCard";
import { AppHeaderSkeleton } from "@/containers/AppHeader";
import { GoalsCardSkeleton } from "@/containers/GoalsCard";
import { PreferencesCardSkeleton } from "@/containers/PreferencesCard";

const TrainSessionLoading: FC = () => (
  <div className="flex h-dvh w-full flex-col overflow-y-auto p-4 md:px-8 md:py-5">
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 md:gap-5">
      <AppHeaderSkeleton>
        <button disabled className="btn btn-sm btn-primary">
          New session
        </button>
      </AppHeaderSkeleton>

      <div className="flex flex-1 flex-col gap-4 md:gap-5">
        <StatsCardSkeleton />

        <PerformanceCardSkeleton />

        <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-[1.4fr_1fr]">
          <div className="flex flex-col gap-4 md:gap-5">
            <KeyHeatmapCardSkeleton />
            <NgramsCardSkeleton />
            <SlowNgramsCardSkeleton />
          </div>
          <div className="flex flex-col gap-4 self-start md:gap-5">
            <GoalsCardSkeleton />
            <PreferencesCardSkeleton />
          </div>
        </div>
      </div>

      <LegalFooter />
    </div>
  </div>
);

export default TrainSessionLoading;
