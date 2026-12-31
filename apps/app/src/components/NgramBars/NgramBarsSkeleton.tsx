import type { FC } from "react";

export const NgramBarsSkeleton: FC = () => (
  <ul className="flex flex-col gap-2.5">
    {[100, 80, 60, 45].map((width) => (
      <li key={width} className="flex h-8 items-center gap-4">
        <span className="skeleton h-8 w-24 shrink-0" />
        <span className="flex-1">
          <span className="skeleton block h-3" style={{ width: `${width}%` }} />
        </span>
      </li>
    ))}
  </ul>
);
