import type { FC } from "react";

const ROWS: number[] = [10, 9, 7];

export const KeyHeatmapSkeleton: FC = () => (
  <div className="flex flex-col items-center gap-1.5">
    {ROWS.map((count, rowIndex) => (
      <div key={rowIndex} className="flex gap-1.5">
        {Array.from({ length: count }, (_, i) => (
          <kbd key={i} className="kbd kbd-sm skeleton rounded-sm" />
        ))}
      </div>
    ))}
  </div>
);
