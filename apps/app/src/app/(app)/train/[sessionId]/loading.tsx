import type { FC } from "react";

import { KeyHeatmapCardSkeleton } from "@/components/KeyHeatmapCard";
import { LegalFooter } from "@/components/LegalFooter";
import { NgramsCardSkeleton } from "@/components/NgramsCard";
import { PerformanceCardSkeleton } from "@/components/PerformanceCard";
import { SlowNgramsCardSkeleton } from "@/components/SlowNgramsCard";
import { StatsCardSkeleton } from "@/components/StatsCard";
import { GoalsCardSkeleton } from "@/containers/GoalsCard";
import { PreferencesCardSkeleton } from "@/containers/PreferencesCard";
import { UserCardSkeleton } from "@/containers/UserCard";

const TrainSessionLoading: FC = () => (
  <div className="flex h-dvh w-full flex-col overflow-y-auto p-4 md:p-8">
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 xl:gap-8">
      <header className="flex items-center justify-between">
        <UserCardSkeleton />

        <div className="flex items-center gap-4">
          <button disabled className="btn btn-sm btn-outline skeleton">
            New Session
          </button>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-4 xl:gap-8">
        <StatsCardSkeleton />

        <PerformanceCardSkeleton />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-8">
          <div className="flex flex-col gap-4 lg:gap-8">
            <KeyHeatmapCardSkeleton />
            <NgramsCardSkeleton />
            <SlowNgramsCardSkeleton />
          </div>
          <div className="flex flex-col gap-4 self-start lg:gap-8">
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
