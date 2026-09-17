"use client";

import type { TChartTooltipProps } from "@/components/ChatTooltip";
import type { FC } from "react";

import { useMemo } from "react";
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
import { IconTarget } from "@tabler/icons-react";

import { Card } from "@/components/Card";
import { ChartTooltip } from "@/components/ChatTooltip";

const TOP_N = 8;

interface INgram {
  ngram: string;
}

interface INgramsCardProps {
  ngrams: INgram[];
}

export const NgramsCard: FC<INgramsCardProps> = ({ ngrams }) => {
  const chartData = useMemo(() => {
    const counts: Record<string, number> = {};

    for (const { ngram } of ngrams) {
      counts[ngram] = (counts[ngram] ?? 0) + 1;
    }

    return Object.entries(counts)
      .filter(([, count]) => count > 0)
      .map(([key, count]) => ({
        ngram: key.length === 2 ? `${key[0]}→${key[1]}` : key,
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, TOP_N);
  }, [ngrams]);

  return (
    <Card
      icon={IconTarget}
      title={
        <span className="flex items-baseline gap-2">
          Weak Sequences
          <span className="text-base-content/50 text-xs font-normal tracking-normal normal-case">
            This session
          </span>
        </span>
      }
    >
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
    </Card>
  );
};

function NGramTooltip(props: TChartTooltipProps) {
  if (!props.active || !props.payload.length) return null;

  const value = props.payload[0].value as number;

  return (
    <ChartTooltip {...props}>
      <div className="flex items-center gap-1.5">
        <span className="bg-error inline-block h-2 w-2 rounded-full" />
        {value} mistype{value > 1 && "s"}
      </div>
    </ChartTooltip>
  );
}
