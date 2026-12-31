import type { FC } from "react";

interface IGoalProgressProps {
  value: number;
  goal: number;
  unit?: string;
}

/** How close a number is to the goal. Takes the text color around it. */
export const GoalProgress: FC<IGoalProgressProps> = ({ value, goal, unit = "" }) => (
  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
    <div className="bg-base-content/15 h-1 min-w-12 flex-1 overflow-hidden rounded-full">
      <div
        className="bg-primary h-full rounded-full"
        style={{ width: `${Math.min(100, (value / goal) * 100)}%` }}
      />
    </div>
    <span className="text-base-content/65 text-sm whitespace-nowrap">
      goal {goal}
      {unit}
    </span>
  </div>
);
