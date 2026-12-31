import type { Icon } from "@tabler/icons-react";
import type { FC, ReactNode } from "react";

import { clsx } from "clsx";

export interface IStat {
  label: string;
  value: string | number;
  icon: Icon;
  description?: ReactNode;
  color?: "primary" | "error";
  /** The number to see first: larger and on a bright field. */
  isMain?: boolean;
}

interface IStatsCardProps {
  stats: IStat[];
  loading?: boolean;
}

export const Stats: FC<IStatsCardProps> = ({ stats, loading = false }) => (
  <div
    className={clsx("grid gap-3 md:gap-4", {
      "grid-cols-3 md:grid-cols-[1.7fr_1fr_1fr_1fr]": stats.some(({ isMain }) => isMain),
      "grid-cols-2": !stats.some(({ isMain }) => isMain),
    })}
  >
    {stats.map(
      ({ label, value, icon: Icon, description, color = "primary", isMain = false }) => (
        <div
          key={label}
          className={clsx("rounded-box bg-base-100 flex min-w-0 flex-col p-4 md:p-5", {
            "col-span-3 md:col-span-1": isMain,
          })}
        >
          <div
            className={clsx("flex items-center gap-1.5 text-sm", {
              "text-base-content/65": !isMain,
            })}
          >
            <Icon
              size={20}
              aria-hidden="true"
              className={clsx("hidden shrink-0 sm:block", {
                "text-primary": !isMain && color === "primary",
                "text-error": !isMain && color === "error",
              })}
            />
            {label}
          </div>
          <div
            className={clsx(
              "mt-auto pt-2 leading-none font-semibold tracking-tight tabular-nums",
              isMain ? "text-primary text-7xl md:text-8xl" : "text-2xl md:text-4xl",
              { "skeleton h-fit w-fit min-w-8 text-transparent": loading },
            )}
          >
            {value}
          </div>
          {description}
        </div>
      ),
    )}
  </div>
);
