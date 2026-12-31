import type { FC } from "react";

import { SESSION_LENGTHS } from "@/constants/profile";

export const TrainSettingsSkeleton: FC = () => (
  <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
    <div className="flex items-center">
      {SESSION_LENGTHS.map((length) => (
        <button
          key={length}
          disabled
          className="btn btn-ghost btn-xs skeleton font-normal"
        >
          {length}
        </button>
      ))}
      <span className="text-base-content/50 ml-1 text-xs">words</span>
    </div>
    <button disabled className="btn btn-ghost btn-xs skeleton font-normal">
      Stop on typo
    </button>
  </div>
);
