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
  <div role="tablist" className="tabs tabs-box gap-2 p-2">
    {tabs.map(({ id, icon: Icon, label, href }) => (
      <Link
        prefetch
        role="tab"
        key={label}
        href={href}
        aria-selected={selectedTabId === id}
        className={clsx(
          "tab text-base-content/50 h-10 gap-2 transition-colors duration-200",
          {
            "tab-active bg-primary text-primary-content": selectedTabId === id,
            "hover:bg-primary/50 hover:text-base-content": selectedTabId !== id,
          },
        )}
      >
        <Icon size={20} />
        <span
          className={clsx("hidden font-semibold sm:inline", {
            inline: selectedTabId === id,
          })}
        >
          {label}
        </span>
      </Link>
    ))}
  </div>
);
