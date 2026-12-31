import type { FC } from "react";

export const GoalProgressSkeleton: FC = () => (
  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
    <div className="h-1 min-w-12 flex-1 rounded-full bg-current/20" />
    <span className="text-sm whitespace-nowrap">
      goal <span className="skeleton text-transparent">100</span>
    </span>
  </div>
);
