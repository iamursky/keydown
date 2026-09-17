"use client";

import type { TChartTooltipProps } from "@/components/ChatTooltip";
import type { FC } from "react";

import { useMemo } from "react";
import { IconActivity } from "@tabler/icons-react";

import { Card } from "@/components/Card";
import { ChartTooltip } from "@/components/ChatTooltip";
import { PerformanceChart } from "@/components/PerformanceChart";

interface IWpmChartSnapshot {
  second: number;
  wpm: number;
}

interface IErrorChartSnapshot {
  second: number;
  word: string;
  ngram: string;
}

interface IPerformanceCardProps {
  wpmChartSnapshots: IWpmChartSnapshot[];
  errorChartSnapshots: IErrorChartSnapshot[];
}

export const PerformanceCard: FC<IPerformanceCardProps> = ({
  wpmChartSnapshots,
  errorChartSnapshots,
}) => {
  const chartData = useMemo(() => {
    const errorCounts = new Map<number, number>();
    const errorDetails = new Map<number, { word: string; ngram: string }[]>();

    for (const { second, word, ngram } of errorChartSnapshots) {
      errorCounts.set(second, (errorCounts.get(second) ?? 0) + 1);
      const details = errorDetails.get(second) ?? [];
      details.push({ word, ngram });
      errorDetails.set(second, details);
    }

    const wpmBySecond = new Map(wpmChartSnapshots.map((s) => [s.second, s.wpm]));
    const seconds = new Set([...wpmBySecond.keys(), ...errorCounts.keys()]);

    return [...seconds]
      .sort((a, b) => a - b)
      .map((second) => ({
        second,
        wpm: wpmBySecond.get(second),
        errors: errorCounts.get(second),
        errorDetails: errorDetails.get(second),
      }));
  }, [wpmChartSnapshots, errorChartSnapshots]);

  return (
    <Card icon={IconActivity} title="Performance">
      <PerformanceChart data={chartData} tooltip={SessionTooltip} />
    </Card>
  );
};

interface IChartDataPoint {
  second: number;
  wpm?: number;
  errors?: number;
  errorDetails?: {
    word: string;
    ngram: string;
  }[];
}

function SessionTooltip(props: TChartTooltipProps) {
  if (!props.active || !props.payload?.length) return null;

  const point = props.payload[0].payload as IChartDataPoint;
  const errorWords =
    point.errors !== undefined ? groupErrorsByWord(point.errorDetails) : null;

  return (
    <ChartTooltip {...props} label={formatLabel(props.label)}>
      {point.wpm !== undefined && <p className="text-primary">{point.wpm} wpm</p>}
      {errorWords &&
        [...errorWords.entries()].map(([word, ngrams]) => (
          <p key={word} className="text-base-content">
            {highlightNgrams(word, ngrams).map((part, i) =>
              part.error ? (
                <span key={i} className="text-error">
                  {part.text}
                </span>
              ) : (
                part.text
              ),
            )}
          </p>
        ))}
    </ChartTooltip>
  );
}

function formatLabel(label?: string | number): string {
  if (typeof label === "number") {
    const minutes = Math.floor(label / 60);
    const seconds = label % 60;

    return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  }

  return String(label);
}

function groupErrorsByWord(
  errorDetails: IChartDataPoint["errorDetails"],
): Map<string, string[]> {
  const byWord = new Map<string, string[]>();

  for (const { word, ngram } of errorDetails ?? []) {
    const ngrams = byWord.get(word) ?? [];
    if (ngram && !ngrams.includes(ngram)) ngrams.push(ngram);
    byWord.set(word, ngrams);
  }

  return byWord;
}

function highlightNgrams(
  word: string,
  ngrams: string[],
): { text: string; error: boolean }[] {
  const parts: { text: string; error: boolean }[] = [];
  let remaining = word;
  let offset = 0;

  for (const ngram of ngrams) {
    const idx = remaining.indexOf(ngram);
    if (idx === -1) continue;
    if (idx > 0) parts.push({ text: remaining.slice(0, idx), error: false });
    parts.push({ text: ngram, error: true });
    offset += idx + ngram.length;
    remaining = word.slice(offset);
  }

  if (remaining) parts.push({ text: remaining, error: false });

  return parts;
}
