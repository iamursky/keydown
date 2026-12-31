import type { Icon } from "@tabler/icons-react";
import type { FC } from "react";

export interface ISkeletonTab {
  icon: Icon;
  label: string;
}

interface ITabsSkeletonProps {
  tabs: ISkeletonTab[];
}

export const TabsSkeleton: FC<ITabsSkeletonProps> = ({ tabs }) => (
  <div role="tablist" className="flex gap-1">
    {tabs.map(({ icon: Icon, label }) => (
      <div role="tab" key={label} className="flex h-9 items-center gap-2 px-3">
        <Icon size={20} className="skeleton text-skeleton" />
        <span className="skeleton text-skeleton hidden sm:inline">{label}</span>
      </div>
    ))}
  </div>
);
