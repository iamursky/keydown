"use client";

import type { ITab } from "@/components/Tabs";
import type { FC } from "react";

import { usePathname } from "next/navigation";
import {
  IconLogout,
  IconSettingsFilled,
  IconTimeline,
  IconTrophy,
} from "@tabler/icons-react";

import { Tabs } from "@/components/Tabs";

export const ProfileTabs: FC = () => {
  const pathname = usePathname();
  const selectedTabId = LEFT_TABS.find(({ href }) => href === pathname)?.id ?? "";

  return (
    <div className="flex items-center justify-between gap-2">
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
