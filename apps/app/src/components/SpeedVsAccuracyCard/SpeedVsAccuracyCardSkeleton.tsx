import type { FC } from "react";

import { IconChartScatter } from "@tabler/icons-react";

import { Card } from "@/components/Card";

export const SpeedVsAccuracyCardSkeleton: FC = () => (
  <Card icon={IconChartScatter} title="Speed and accuracy">
    <div className="flex h-64 w-full flex-col">
      <div className="flex flex-1">
        <div className="flex flex-col justify-between pr-1">
          {[...Array(5)].map((_, i) => (
            <span key={i} className="skeleton h-fit leading-none text-transparent">
              100%
            </span>
          ))}
        </div>
        <div className="relative flex-1">
          {DOTS.map(({ left, bottom, opacity }, i) => (
            <div
              key={i}
              className="bg-base-300 absolute h-2.5 w-2.5 -translate-x-1/2 translate-y-1/2 rounded-full"
              style={{ left, bottom, opacity }}
            />
          ))}
        </div>
      </div>
      <div className="flex items-start justify-around pt-1.5">
        <span className="invisible pr-1 leading-none text-transparent">100%</span>
        <div className="flex flex-1 justify-around">
          {[...Array(5)].map((_, i) => (
            <span key={i} className="skeleton h-fit leading-none text-transparent">
              000
            </span>
          ))}
        </div>
      </div>
    </div>
  </Card>
);

const DOTS = [
  { left: "8%", bottom: "12%", opacity: 0.12 },
  { left: "14%", bottom: "22%", opacity: 0.18 },
  { left: "18%", bottom: "15%", opacity: 0.24 },
  { left: "24%", bottom: "30%", opacity: 0.3 },
  { left: "30%", bottom: "22%", opacity: 0.36 },
  { left: "35%", bottom: "35%", opacity: 0.42 },
  { left: "40%", bottom: "28%", opacity: 0.48 },
  { left: "44%", bottom: "42%", opacity: 0.54 },
  { left: "50%", bottom: "50%", opacity: 0.6 },
  { left: "54%", bottom: "40%", opacity: 0.66 },
  { left: "60%", bottom: "58%", opacity: 0.72 },
  { left: "65%", bottom: "52%", opacity: 0.76 },
  { left: "70%", bottom: "65%", opacity: 0.82 },
  { left: "75%", bottom: "60%", opacity: 0.87 },
  { left: "80%", bottom: "72%", opacity: 0.92 },
  { left: "84%", bottom: "65%", opacity: 0.95 },
  { left: "88%", bottom: "78%", opacity: 0.98 },
  { left: "92%", bottom: "83%", opacity: 1.0 },
];
