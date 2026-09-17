"use client";

import type { TooltipProps } from "recharts/types/component/Tooltip";
import type { CartesianChartProps } from "recharts/types/util/types";

import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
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
          strokeOpacity={0.25}
          strokeDasharray="8 8"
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
          domain={["dataMin - 5", "dataMax + 5"]}
          width={24}
          axisLine={false}
          tickLine={false}
          stroke="var(--color-base-content)"
          strokeWidth={2}
          opacity={0.5}
          tick={{
            fill: "var(--color-base-content)",
            opacity: 0.5,
            fontSize: 12,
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
        <Line
          yAxisId="wpm"
          dataKey="wpm"
          type="monotone"
          stroke="var(--color-primary)"
          dot={false}
          strokeWidth={2}
          connectNulls
        />
        <Bar
          yAxisId="errors"
          dataKey="errors"
          fill="var(--color-error)"
          opacity={0.5}
          maxBarSize={12}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
