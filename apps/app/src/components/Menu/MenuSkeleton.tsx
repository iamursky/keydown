import type { Icon } from "@tabler/icons-react";
import type { FC } from "react";

export interface IMenuSkeletonItem {
  label: string;
  icon: Icon;
}

interface IMenuSkeletonProps {
  items: IMenuSkeletonItem[];
}

export const MenuSkeleton: FC<IMenuSkeletonProps> = ({ items }) => (
  <ul className="menu w-full gap-1 p-0">
    {items.map(({ icon: Icon, label }, index) => (
      <li key={index}>
        <label className="-mx-2 flex items-center justify-between px-2">
          <span className="text-base-content skeleton skeleton-text flex items-center gap-2.5">
            <Icon size={20} />
            {label}
          </span>
          <input
            disabled
            type="checkbox"
            className="toggle toggle-sm toggle-accent skeleton"
          />
        </label>
      </li>
    ))}
  </ul>
);
