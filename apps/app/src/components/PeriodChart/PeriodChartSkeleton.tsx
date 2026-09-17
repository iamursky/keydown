import type { FC } from "react";

export const PeriodChartSkeleton: FC = () => (
  <div className="flex h-64 w-full flex-col">
    <div className="flex flex-1">
      <div className="flex flex-col justify-between pr-1">
        {[...Array(5)].map((_, i) => (
          <span key={i} className="skeleton h-fit leading-none text-transparent">
            xxx
          </span>
        ))}
      </div>
      <div className="flex flex-1 gap-[4%] px-1">
        {BARS.map(([acc, wpm], i) => (
          <div key={i} className="flex flex-1 items-end justify-center gap-px">
            <div
              className="skeleton w-full rounded-t-sm"
              style={{ height: acc > 0 ? `${acc}%` : 0 }}
            />
            <div
              className="skeleton w-full rounded-t-sm"
              style={{ height: wpm > 0 ? `${wpm}%` : 0 }}
            />
          </div>
        ))}
      </div>
    </div>
    <div className="flex items-start justify-around pt-1.5">
      <span className="invisible pr-1 text-transparent">xxx</span>
      <div className="flex flex-1 justify-around">
        {[...Array(7)].map((_, i) => (
          <span key={i} className="skeleton h-fit leading-none text-transparent">
            xxx
          </span>
        ))}
      </div>
    </div>
  </div>
);

const BARS = [
  [50, 68],
  [54, 72],
  [59, 76],
  [64, 80],
  [69, 83],
  [74, 86],
  [80, 90],
] as const;
