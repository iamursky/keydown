import type { FC } from "react";

export const TrainModesSkeleton: FC = () => (
  <div className="flex items-center">
    {["Words", "Learn", "Books", "Code", "My text"].map((label) => (
      <button
        key={label}
        disabled
        className="text-base-content/65 h-8 flex-1 px-2.5 text-sm whitespace-nowrap sm:px-3"
      >
        {label}
      </button>
    ))}
  </div>
);
