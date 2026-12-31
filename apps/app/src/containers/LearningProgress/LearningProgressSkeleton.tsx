import type { FC } from "react";

import { LETTER_ORDER } from "@/constants/learning";

export const LearningProgressSkeleton: FC = () => (
  <ol className="flex flex-wrap justify-center gap-1">
    {Array.from(LETTER_ORDER, (letter) => (
      <li key={letter} className="skeleton h-7 w-6 rounded md:h-9 md:w-8" />
    ))}
  </ol>
);
