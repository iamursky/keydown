import type { FC } from "react";

const LINE_POINTS =
  "0,38 5,38 8,72 15,28 22,46 28,42 35,34 45,20 55,22 65,48 70,52 78,58 85,48 90,50 95,52 100,50";

const BAR_X_POSITIONS = [7, 20, 48, 68, 84];

export const PerformanceChartSkeleton: FC = () => (
  <div className="flex h-64 w-full flex-col">
    <div className="flex flex-1">
      <div className="flex w-6 flex-col items-end justify-around pr-1">
        {[...Array(4)].map((_, i) => (
          <span key={i} className="skeleton text-xs leading-none text-transparent">
            00
          </span>
        ))}
      </div>
      <div className="relative flex-1">
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          {BAR_X_POSITIONS.map((x) => (
            <rect
              key={x}
              x={x}
              y={55}
              width={1}
              height={50}
              fill="var(--color-base-300)"
            />
          ))}
          <polyline
            points={LINE_POINTS}
            fill="none"
            stroke="var(--color-base-300)"
            strokeWidth={3}
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
    <div className="flex justify-between pt-1.5 pl-6">
      {[...Array(6)].map((_, i) => (
        <span key={i} className="skeleton text-xs leading-none text-transparent">
          00:00
        </span>
      ))}
    </div>
  </div>
);
