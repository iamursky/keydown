"use client";

import type { TChartTooltipProps } from "@/components/ChatTooltip";
import type { TStatsPeriod } from "@/contexts/stats";
import type { FC } from "react";
import type { BarShapeProps } from "recharts";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Rectangle,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { ChartTooltip } from "@/components/ChatTooltip";

import { PeriodChartSkeleton } from "./PeriodChartSkeleton";

interface IPeriodChartEntry {
  day: string;
  wpm: number;
  accuracy: number;
}

interface IPeriodChartProps {
  loading?: boolean;
  data: IPeriodChartEntry[];
  period: TStatsPeriod;
}

export const PeriodChart: FC<IPeriodChartProps> = ({ loading = false, data, period }) => {
  if (loading) return <PeriodChartSkeleton />;

  const xAxisInterval = period === "month" ? 4 : 0;

  return (
    <ResponsiveContainer width="100%" height={256}>
      <BarChart data={data} barCategoryGap="15%">
        <CartesianGrid
          vertical={false}
          stroke="var(--color-base-content)"
          strokeOpacity={0.5}
          strokeDasharray="8 8"
        />
        <XAxis
          dataKey="day"
          interval={xAxisInterval}
          tick={{ fill: "var(--color-base-content)" }}
        />
        <YAxis
          domain={["dataMin - 2", "dataMax + 2"]}
          width={30}
          allowDecimals={false}
          tick={{ fill: "var(--color-base-content)" }}
        />
        <Tooltip
          content={WpmTooltip}
          cursor={{
            fill: "var(--color-base-content)",
            fillOpacity: 0.1,
          }}
        />
        <Bar
          dataKey="accuracy"
          radius={[3, 3, 0, 0]}
          shape={(props: BarShapeProps) => (
            <Rectangle
              {...props}
              fill="color-mix(in oklab, var(--color-base-content) 30%, var(--color-base-200))"
              strokeWidth={0}
            />
          )}
        />
        <Bar
          dataKey="wpm"
          radius={[3, 3, 0, 0]}
          shape={(props: BarShapeProps) => (
            <Rectangle {...props} fill="var(--color-primary)" strokeWidth={0} />
          )}
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

function WpmTooltip(props: TChartTooltipProps) {
  if (!props.active || !props.payload.length) return null;

  return (
    <ChartTooltip {...props}>
      <div className="flex items-center gap-1.5">
        <span className="bg-primary inline-block h-2 w-2 rounded-full" />
        {props.payload[1].value} wpm
      </div>
      <div className="flex items-center gap-1.5">
        <span className="bg-base-content/40 inline-block h-2 w-2 rounded-full" />
        {props.payload[0].value}% acc
      </div>
    </ChartTooltip>
  );
}
