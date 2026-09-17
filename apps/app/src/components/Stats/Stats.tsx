import type { Icon } from "@tabler/icons-react";
import type { FC, ReactNode } from "react";

import { clsx } from "clsx";

export interface IStat {
  label: string;
  value: string | number;
  icon: Icon;
  description?: ReactNode;
  color?: "primary" | "error";
}

interface IStatsCardProps {
  stats: IStat[];
  loading?: boolean;
}

export const Stats: FC<IStatsCardProps> = ({ stats, loading = false }) => {
  return (
    <div
      className="stats stats-vertical border-base-content/30 md:stats-horizontal w-full border"
      style={{ gridTemplateColumns: `repeat(${stats.length}, 1fr)` }}
    >
      {stats.map(({ label, value, icon: Icon, description, color = "primary" }) => (
        <div className="stat p-4" key={label}>
          <Icon
            size={20}
            className={clsx("stat-figure", {
              "text-primary": color === "primary",
              "text-error": color === "error",
            })}
          />
          <div
            className={clsx(
              "stat-title mb-1 leading-none font-semibold tracking-wide uppercase",
              {
                "text-primary": color === "primary",
                "text-error": color === "error",
              },
            )}
          >
            {label}
          </div>
          <div
            className={clsx("stat-value text-2xl leading-none", {
              "skeleton h-fit w-fit min-w-8 text-transparent": loading,
            })}
          >
            {value}
          </div>
          {description}
        </div>
      ))}
    </div>
  );
};
