import type { Icon } from "@tabler/icons-react";
import type { FC } from "react";

interface IRangeSkeletonProps {
  icon: Icon;
  label: string;
  minLabel?: string;
  maxLabel?: string;
}

export const RangeSkeleton: FC<IRangeSkeletonProps> = ({
  icon: Icon,
  label,
  minLabel,
  maxLabel,
}) => (
  <div className="flex flex-col">
    <div className="text-base-content mb-1 inline-flex items-center gap-1 self-start">
      <Icon size={20} />
      <span>{label}</span>
    </div>
    <div className="relative">
      <input
        disabled
        type="range"
        className="range range-neutral range-xs skeleton w-full"
      />
    </div>
    <div className="text-base-content/50 mt-1 flex justify-between px-0.5 text-xs">
      <span>{minLabel}</span>
      <span>{maxLabel}</span>
    </div>
  </div>
);
