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
  <div role="tablist" className="tabs tabs-box border-base-content/30 border">
    {tabs.map(({ icon: Icon, label }) => (
      <div role="tab" key={label} className="tab h-10 gap-2">
        <Icon size={20} className="skeleton text-skeleton" />
        <span className="skeleton text-skeleton hidden sm:inline">{label}</span>
      </div>
    ))}
  </div>
);
