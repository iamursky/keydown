import type { FC } from "react";

import { IconFlame } from "@tabler/icons-react";

export const StreakBadgeSkeleton: FC = () => (
  <span className="text-base-content/50 flex items-center gap-1 font-bold">
    <IconFlame size={20} aria-hidden="true" />
    <span className="skeleton h-4 w-4" />
  </span>
);
