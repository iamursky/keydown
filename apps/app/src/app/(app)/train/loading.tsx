import type { FC } from "react";

import { TrainSettingsSkeleton } from "@/containers/TrainSettings";

const TrainerLoading: FC = () => (
  <div className="flex h-dvh w-full flex-col gap-4 p-4 md:gap-6 md:p-8">
    <TrainSettingsSkeleton />
    <div className="relative mx-auto flex w-full max-w-4xl flex-1 items-center justify-center">
      <div className="flex w-full flex-wrap justify-center gap-3">
        {[
          88, 42, 110, 30, 72, 125, 38, 95, 55, 28, 105, 48, 82, 35, 118, 62, 44, 98, 25,
          88, 115, 52, 38, 76, 130, 42, 60, 95, 33,
        ].map((width, i) => (
          <div
            key={i}
            className="skeleton h-4 rounded-md md:h-10"
            style={{ width: `${width}px` }}
          ></div>
        ))}
      </div>
    </div>
  </div>
);

export default TrainerLoading;
