import type { Icon } from "@tabler/icons-react";
import type { FC } from "react";

import clsx from "clsx";
import Link from "next/link";

export interface ITab {
  id: string;
  icon: Icon;
  label: string;
  href: string;
}

interface ITabsProps {
  tabs: ITab[];
  selectedTabId: string;
}

export const Tabs: FC<ITabsProps> = ({ tabs, selectedTabId }) => (
  <div role="tablist" className="flex gap-1">
    {tabs.map(({ id, icon: Icon, label, href }) => (
      <Link
        prefetch
        role="tab"
        key={label}
        href={href}
        aria-selected={selectedTabId === id}
        className={clsx(
          "flex h-9 items-center gap-2 rounded-md px-3 text-sm transition-colors",
          {
            "bg-base-100 text-base-content font-medium": selectedTabId === id,
            "text-base-content/65 hover:text-base-content": selectedTabId !== id,
          },
        )}
      >
        <Icon size={20} />
        <span
          className={clsx("hidden sm:inline", {
            inline: selectedTabId === id,
          })}
        >
          {label}
        </span>
      </Link>
    ))}
  </div>
);
