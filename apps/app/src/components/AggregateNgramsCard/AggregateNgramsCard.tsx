"use client";

import type { TChartTooltipProps } from "@/components/ChatTooltip";
import type { FC } from "react";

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
import { IconVersionsFilled } from "@tabler/icons-react";

import { Card } from "@/components/Card";
import { ChartTooltip } from "@/components/ChatTooltip";

interface INgramChartEntry {
  ngram: string;
  count: number;
}

interface IAggregateNgramsCardProps {
  loading?: boolean;
  chartData: INgramChartEntry[];
  periodLabel: string;
}

export const AggregateNgramsCard: FC<IAggregateNgramsCardProps> = ({
  loading = false,
  chartData,
  periodLabel,
}) => (
  <Card
    icon={IconVersionsFilled}
    title={
      <span className="flex items-baseline gap-2">
        Weak Sequences
        <span className="text-base-content/50 text-xs font-normal tracking-normal normal-case">
          {periodLabel}
        </span>
      </span>
    }
  >
    {loading ? (
      <div className="flex h-64 w-full flex-col">
        <div className="flex flex-1 flex-col justify-around">
          {WIDTHS.map((w, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="skeleton h-3 w-13 shrink-0" />
              <div className="skeleton h-4 rounded-r-sm" style={{ width: `${w}%` }} />
            </div>
          ))}
        </div>
        <div className="flex justify-between pt-1 pl-15">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="skeleton h-3 w-8" />
          ))}
        </div>
      </div>
    ) : (
      <ResponsiveContainer width="100%" height={256}>
        <BarChart data={chartData} layout="vertical" barCategoryGap="15%">
          <CartesianGrid
            horizontal={false}
            stroke="var(--color-base-content)"
            strokeOpacity={0.3}
            strokeDasharray="8 8"
          />
          <XAxis
            type="number"
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
            tick={{ fill: "var(--color-base-content)" }}
            tickFormatter={(v: number) => `${v}`}
            domain={[0, "dataMax + 1"]}
          />
          <YAxis
            type="category"
            dataKey="ngram"
            tickLine={false}
            tick={{ fill: "var(--color-base-content)" }}
            width="auto"
          />
          <Tooltip
            content={NGramTooltip}
            cursor={{
              fill: "var(--color-base-content)",
              fillOpacity: 0.1,
            }}
          />
          <Bar
            dataKey="count"
            radius={[0, 3, 3, 0]}
            shape={(props) => <Rectangle {...props} fill="var(--color-error)" />}
          />
        </BarChart>
      </ResponsiveContainer>
    )}
  </Card>
);

const WIDTHS = [100, 92, 86, 80, 72, 65, 60, 55];

function NGramTooltip(props: TChartTooltipProps) {
  if (!props.active || !props.payload.length) return null;

  const value = Number(props.payload[0].value);

  return (
    <ChartTooltip {...props}>
      <div className="flex items-center gap-1.5">
        <span className="bg-error inline-block h-2 w-2 rounded-full" />
        {value} mistype{value > 1 && "s"}
      </div>
    </ChartTooltip>
  );
}
