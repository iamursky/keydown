import type { FC } from "react";

import { KeyHeatmapCardSkeleton } from "@/components/KeyHeatmapCard";
import { LegalFooter } from "@/components/LegalFooter";
import { NgramsCardSkeleton } from "@/components/NgramsCard";
import { PerformanceCardSkeleton } from "@/components/PerformanceCard";
import { StatsCardSkeleton } from "@/components/StatsCard";
import { UserCardSkeleton } from "@/containers/UserCard";

const TrainerSessionLoading: FC = () => (
  <div className="flex h-dvh w-full flex-col overflow-y-auto p-4 md:p-8">
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 md:gap-5">
      <header className="flex items-center justify-between">
        <UserCardSkeleton />
        <div className="skeleton h-10 w-21.5 rounded-md" />
      </header>

      <div className="flex flex-1 flex-col gap-4 md:gap-5">
        <StatsCardSkeleton />
        <PerformanceCardSkeleton />
        <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-2">
          <NgramsCardSkeleton />
          <div className="flex flex-col gap-4 self-start md:gap-5">
            <KeyHeatmapCardSkeleton />
          </div>
        </div>
      </div>

      <LegalFooter />
    </div>
  </div>
);

export default TrainerSessionLoading;
