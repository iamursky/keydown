import type { ISkeletonTab } from "@/components/Tabs/TabsSkeleton";
import type { FC } from "react";

import { IconSettingsFilled, IconTimeline, IconTrophy } from "@tabler/icons-react";

import { TabsSkeleton } from "@/components/Tabs";

export const ProfileTabsSkeleton: FC = () => (
  <div className="flex items-center justify-between gap-2">
    <TabsSkeleton tabs={LEFT_TABS} />
  </div>
);

const LEFT_TABS: ISkeletonTab[] = [
  {
    label: "Statistics",
    icon: IconTimeline,
  },
  {
    label: "Leaderboard",
    icon: IconTrophy,
  },
  {
    label: "Settings",
    icon: IconSettingsFilled,
  },
];
