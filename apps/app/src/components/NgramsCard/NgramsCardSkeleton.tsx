import type { FC } from "react";

import { IconVersionsFilled } from "@tabler/icons-react";

import { Card } from "@/components/Card";

const widths = [90, 88, 86, 80, 79, 75, 74, 72];

export const NgramsCardSkeleton: FC = () => (
  <Card
    icon={IconVersionsFilled}
    title={
      <span className="flex items-baseline gap-2">
        Weak Sequences
        <span className="text-base-content/50 text-xs font-normal tracking-normal normal-case">
          This session
        </span>
      </span>
    }
  >
    <div className="flex h-64 w-full flex-col">
      <div className="flex flex-1 flex-col justify-around">
        {widths.map((w, i) => (
          <div key={i} className="flex h-12.5 w-full items-center gap-2">
            <span className="skeleton shrink-0 leading-none text-transparent">xxx</span>
            <span
              className="skeleton h-8.5 w-full rounded-sm"
              style={{ width: `${w}%` }}
            />
          </div>
        ))}
      </div>
      <div className="flex w-full justify-between pt-1.5 pl-6">
        {[...Array(5)].map((_, i) => (
          <span key={i} className="skeleton h-fit leading-none text-transparent">
            5%
          </span>
        ))}
      </div>
    </div>
  </Card>
);
