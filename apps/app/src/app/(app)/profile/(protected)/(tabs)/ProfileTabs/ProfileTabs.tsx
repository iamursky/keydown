"use client";

import type { ITab } from "@/components/Tabs";
import type { FC } from "react";

import { useSelectedLayoutSegment } from "next/navigation";
import {
  IconLogout,
  IconSettingsFilled,
  IconTimeline,
  IconTrophy,
} from "@tabler/icons-react";

import { Tabs } from "@/components/Tabs";

export const ProfileTabs: FC = () => {
  const selectedLayoutSegment = useSelectedLayoutSegment();
  const selectedTabId = selectedLayoutSegment || "statistics";

  return (
    <div className="border-base-content/30 flex items-center justify-between gap-2 rounded-xl border">
      <Tabs tabs={LEFT_TABS} selectedTabId={selectedTabId} />
      <Tabs tabs={RIGHT_TABS} selectedTabId={selectedTabId} />
    </div>
  );
};

export const LEFT_TABS: ITab[] = [
  {
    id: "statistics",
    label: "Statistics",
    icon: IconTimeline,
    href: "/profile/statistics",
  },
  {
    id: "leaderboard",
    label: "Leaderboard",
    icon: IconTrophy,
    href: "/leaderboard",
  },
  {
    id: "settings",
    label: "Settings",
    icon: IconSettingsFilled,
    href: "/profile/settings",
  },
];

const RIGHT_TABS: ITab[] = [
  {
    id: "logout",
    label: "Log out",
    icon: IconLogout,
    href: "/profile/logout",
  },
];
