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
      <BarChart data={data} barCategoryGap="20%">
        <CartesianGrid
          vertical={false}
          stroke="var(--color-base-content)"
          strokeOpacity={0.12}
        />
        <XAxis
          dataKey="day"
          axisLine={false}
          tickLine={false}
          interval={xAxisInterval}
          tick={{ fill: "var(--color-base-content)", opacity: 0.7, fontSize: 14 }}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          width={36}
          allowDecimals={false}
          tick={{ fill: "var(--color-base-content)", opacity: 0.7, fontSize: 14 }}
        />
        <Tooltip
          content={WpmTooltip}
          cursor={{
            fill: "var(--color-base-content)",
            fillOpacity: 0.1,
          }}
        />
        <Bar
          dataKey="wpm"
          radius={[8, 8, 0, 0]}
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

  const { wpm, accuracy } = props.payload[0].payload as IPeriodChartEntry;

  return (
    <ChartTooltip {...props}>
      <div className="flex items-center gap-1.5">
        <span className="bg-primary inline-block h-2 w-2 rounded-full" />
        {wpm} wpm
      </div>
      <div className="flex items-center gap-1.5">
        <span className="bg-base-content/40 inline-block h-2 w-2 rounded-full" />
        {accuracy}% accuracy
      </div>
    </ChartTooltip>
  );
}
