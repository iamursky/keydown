"use client";

import type { TooltipProps } from "recharts/types/component/Tooltip";
import type { CartesianChartProps } from "recharts/types/util/types";

import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type TChartDataPoint<T> = {
  data: CartesianChartProps<T>["data"];
  tooltip: TooltipProps["content"];
};

export function PerformanceChart<T>({ data, tooltip }: TChartDataPoint<T>) {
  return (
    <ResponsiveContainer width="100%" height={256}>
      <ComposedChart data={data}>
        <CartesianGrid
          yAxisId="wpm"
          vertical={false}
          stroke="var(--color-base-content)"
          strokeOpacity={0.12}
        />
        <XAxis
          dataKey="second"
          axisLine={false}
          tickLine={false}
          tick={false}
          height={1}
        />
        <YAxis
          yAxisId="wpm"
          domain={[
            (min: number) => Math.max(0, Math.floor(min) - 5),
            (max: number) => Math.ceil(max) + 5,
          ]}
          width={32}
          axisLine={false}
          tickLine={false}
          stroke="var(--color-base-content)"
          strokeWidth={2}
          opacity={0.5}
          tick={{
            fill: "var(--color-base-content)",
            opacity: 0.7,
            fontSize: 14,
          }}
        />
        <YAxis
          yAxisId="errors"
          domain={[0, "dataMax + 1"]}
          orientation="right"
          width={0}
          allowDecimals={false}
          axisLine={false}
          tickLine={false}
          tick={false}
          stroke="var(--color-error)"
          strokeWidth={2}
          opacity={0.5}
        />
        <Tooltip content={tooltip} />
        <Area
          yAxisId="wpm"
          dataKey="wpm"
          type="monotone"
          stroke="var(--color-primary)"
          fill="var(--color-primary)"
          fillOpacity={0.14}
          dot={false}
          strokeWidth={3}
          connectNulls
        />
        <Bar
          yAxisId="errors"
          dataKey="errors"
          fill="var(--color-error)"
          radius={[4, 4, 0, 0]}
          maxBarSize={10}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
