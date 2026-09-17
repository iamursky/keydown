"use client";

import type { TChartTooltipProps } from "@/components/ChatTooltip";
import type { FC } from "react";
import type { DotProps } from "recharts";

import {
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { IconChartScatter } from "@tabler/icons-react";

import { Card } from "@/components/Card";
import { ChartTooltip } from "@/components/ChatTooltip";

import { SpeedVsAccuracyCardSkeleton } from "./SpeedVsAccuracyCardSkeleton";

export interface IScatterPoint {
  wpm: number;
  accuracy: number;
  opacity: number;
}

interface ISpeedVsAccuracyCardProps {
  loading?: boolean;
  data: IScatterPoint[];
  wpmDomain: [number, number];
  accuracyDomain: [number, number];
}

export const SpeedVsAccuracyCard: FC<ISpeedVsAccuracyCardProps> = ({
  loading = false,
  data,
  wpmDomain,
  accuracyDomain,
}) => {
  if (loading) return <SpeedVsAccuracyCardSkeleton />;

  return (
    <Card icon={IconChartScatter} title="Speed vs Accuracy">
      <ResponsiveContainer width="100%" height={256}>
        <ScatterChart>
          <CartesianGrid
            stroke="var(--color-base-content)"
            strokeOpacity={0.25}
            strokeDasharray="8 8"
          />
          <XAxis
            dataKey="wpm"
            type="number"
            name="WPM"
            domain={wpmDomain}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--color-base-content)", opacity: 0.5, fontSize: 12 }}
            tickFormatter={(v: number) => String(Math.round(v))}
            label={{
              value: "WPM",
              position: "insideBottomRight",
              offset: -4,
              fill: "var(--color-base-content)",
              opacity: 0.5,
              fontSize: 12,
            }}
          />
          <YAxis
            dataKey="accuracy"
            type="number"
            name="Accuracy"
            domain={accuracyDomain}
            width={36}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--color-base-content)", opacity: 0.5, fontSize: 12 }}
            tickFormatter={(v: number) => `${Math.round(v)}%`}
          />
          <Tooltip content={ScatterTooltip} cursor={{ strokeDasharray: "4 4" }} />
          <Scatter data={data} shape={RecentDot} />
        </ScatterChart>
      </ResponsiveContainer>
    </Card>
  );
};

interface IRecentDotProps extends DotProps {
  payload?: IScatterPoint;
}

function RecentDot({ cx, cy, payload }: IRecentDotProps) {
  if (cx === undefined || cy === undefined || !payload) return null;

  return (
    <circle
      cx={cx}
      cy={cy}
      r={5}
      fill="var(--color-primary)"
      fillOpacity={payload.opacity}
    />
  );
}

function ScatterTooltip(props: TChartTooltipProps) {
  if (!props.active || !props.payload?.length) return null;

  const point = props.payload[0].payload as IScatterPoint;

  return (
    <ChartTooltip {...props}>
      <p className="text-primary">{point.wpm.toFixed(1)} wpm</p>
      <p className="text-base-content/70">{point.accuracy.toFixed(1)}% accuracy</p>
    </ChartTooltip>
  );
}
