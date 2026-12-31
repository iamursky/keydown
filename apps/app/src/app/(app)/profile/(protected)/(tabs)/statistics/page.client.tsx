"use client";

import type { TNgramEntry } from "@/types/stats";
import type { FC } from "react";

import { useMemo } from "react";
import { toStandardWpm } from "@keydown/schemas";

import { useDailyStats } from "@/api/getDailyStats";
import { useSessionsByDateRange } from "@/api/getSessionsByDateRange";
import { AggregateNgramsCard } from "@/components/AggregateNgramsCard";
import { AggregateStatsCard } from "@/components/AggregateStatsCard";
import { PeriodChart } from "@/components/PeriodChart";
import { ProgressCard } from "@/components/ProgressCard";
import { SpeedVsAccuracyCard } from "@/components/SpeedVsAccuracyCard";
import { GoalsCard } from "@/containers/GoalsCard";
import { PreferencesCard } from "@/containers/PreferencesCard";
import { StreakCard } from "@/containers/StreakCard";
import { useStats } from "@/contexts/stats";
import { usePreferences } from "@/hooks/usePreferences";
import { getSessionWpm } from "@/utils/getSessionWpm";

const TOP_N_NGRAMS = 8;
const MIN_WORDS_FOR_SCATTER = 15;
const SCATTER_AXIS_PADDING = 5;
const SCATTER_MIN_OPACITY = 0.12;

const PERIOD_LENGTH = {
  week: 7,
  month: 30,
  year: 365,
};

const PERIOD_LABEL = {
  week: "This week",
  month: "This month",
  year: "This year",
};

export const CSRStatisticsPage: FC = () => {
  const { period, setPeriod, startDate, endDate } = useStats();

  const dailyStats = useDailyStats({ startDate, endDate });
  const periodSessionsQuery = useSessionsByDateRange({ startDate, endDate });
  const { preferences } = usePreferences();

  const { wpmGoal, accuracyGoal } = preferences;

  //#region Aggregate stats (StatsCard)
  const aggregateStats = useMemo(() => {
    if (!dailyStats.data || dailyStats.data.length === 0) {
      return { wpm: 0, accuracy: 0, sessions: 0, words: 0 };
    }

    let wpmSum = 0;
    let accuracySum = 0;
    let sessions = 0;
    let words = 0;

    for (const day of dailyStats.data) {
      wpmSum += toStandardWpm(day.wpmSum, day);
      accuracySum += day.accuracySum;
      sessions += day.sessionCount;
      words += day.totalWords;
    }

    const wpm = sessions > 0 ? Math.round(wpmSum / sessions) : 0;
    const accuracy = sessions > 0 ? Math.round((accuracySum / sessions) * 10) / 10 : 0;

    return { wpm, accuracy, sessions, words };
  }, [dailyStats.data]);
  //#endregion

  //#region Ngrams chart data
  const ngramsChartData = useMemo(() => {
    if (!dailyStats.data) return [];

    const aggregate: Record<string, TNgramEntry> = {};
    for (const day of dailyStats.data) {
      for (const [key, val] of Object.entries(day.ngrams ?? {})) {
        const current = aggregate[key] ?? { count: 0 };
        aggregate[key] = { count: current.count + val.count };
      }
    }

    return Object.entries(aggregate)
      .filter(([, v]) => v.count > 0)
      .map(([key, v]) => ({
        ngram: key.length === 2 ? `${key[0]}→${key[1]}` : key,
        count: v.count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, TOP_N_NGRAMS);
  }, [dailyStats.data]);
  //#endregion

  //#region Period chart data
  const periodChartData = useMemo(() => {
    const statsMap = new Map((dailyStats.data ?? []).map((s) => [s.date, s]));

    if (period === "year") {
      const months: Record<
        string,
        { wpmSum: number; accuracySum: number; count: number }
      > = {};
      const d = new Date(startDate + "T00:00:00");
      const end = new Date(endDate + "T00:00:00");
      while (d <= end) {
        const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        const key = dateStr.slice(0, 7);
        if (!months[key]) months[key] = { wpmSum: 0, accuracySum: 0, count: 0 };
        const stats = statsMap.get(dateStr);
        if (stats && stats.sessionCount > 0) {
          months[key].wpmSum += toStandardWpm(stats.wpmSum, stats) / stats.sessionCount;
          months[key].accuracySum += stats.accuracySum / stats.sessionCount;
          months[key].count += 1;
        }
        d.setDate(d.getDate() + 1);
      }
      return Object.entries(months).map(([key, val]) => {
        const label = new Date(key + "-02").toLocaleDateString("en-US", {
          month: "short",
        });
        if (val.count === 0) return { day: label, wpm: 0, accuracy: 0 };
        return {
          day: label,
          wpm: Math.round(val.wpmSum / val.count),
          accuracy: Math.round(val.accuracySum / val.count),
        };
      });
    }

    const days = PERIOD_LENGTH[period];
    return Array.from({ length: days }, (_, i) => {
      const d = new Date(startDate + "T00:00:00");
      d.setDate(d.getDate() + i);
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const label =
        period === "week"
          ? d.toLocaleDateString("en-US", { weekday: "short" })
          : d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      const stats = statsMap.get(dateStr);

      if (!stats || stats.sessionCount === 0) return { day: label, wpm: 0, accuracy: 0 };

      return {
        day: label,
        wpm: Math.round(toStandardWpm(stats.wpmSum, stats) / stats.sessionCount),
        accuracy: Math.round(stats.accuracySum / stats.sessionCount),
      };
    });
  }, [dailyStats.data, startDate, endDate, period]);
  //#endregion

  //#region Speed vs Accuracy scatter data
  const scatterData = useMemo(() => {
    const sessions = (periodSessionsQuery.data ?? []).filter(
      (s) => s.totalWords >= MIN_WORDS_FOR_SCATTER,
    );

    if (sessions.length === 0) {
      return {
        data: [],
        wpmDomain: [0, 100] as [number, number],
        accuracyDomain: [0, 100] as [number, number],
      };
    }

    const points = sessions.map((s, i) => {
      const accuracy =
        s.totalKeystrokes > 0 ? (s.correctKeystrokes / s.totalKeystrokes) * 100 : 100;

      const opacity =
        sessions.length === 1
          ? 1
          : SCATTER_MIN_OPACITY + (1 - SCATTER_MIN_OPACITY) * (i / (sessions.length - 1));

      return { wpm: getSessionWpm(s), accuracy, opacity };
    });

    const wpms = points.map((p) => p.wpm);
    const accs = points.map((p) => p.accuracy);

    const wpmDomain: [number, number] = [
      Math.floor(Math.min(...wpms)) - SCATTER_AXIS_PADDING,
      Math.ceil(Math.max(...wpms)) + SCATTER_AXIS_PADDING,
    ];

    const accuracyDomain: [number, number] = [
      Math.max(0, Math.floor(Math.min(...accs)) - SCATTER_AXIS_PADDING),
      Math.min(100, Math.ceil(Math.max(...accs)) + SCATTER_AXIS_PADDING),
    ];

    return { data: points, wpmDomain, accuracyDomain };
  }, [periodSessionsQuery.data]);
  //#endregion

  return (
    <div className="flex flex-col gap-4 py-4 lg:gap-8 lg:py-8">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-8">
        <GoalsCard />
        <PreferencesCard />
      </div>

      <StreakCard />

      <AggregateStatsCard
        loading={dailyStats.isPending}
        wpm={aggregateStats.wpm}
        accuracy={aggregateStats.accuracy}
        sessions={aggregateStats.sessions}
        words={aggregateStats.words}
        wpmGoal={wpmGoal}
        accuracyGoal={accuracyGoal}
      />

      <ProgressCard period={period} onPeriodChange={setPeriod}>
        <PeriodChart
          loading={dailyStats.isPending}
          data={periodChartData}
          period={period}
        />
      </ProgressCard>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-8">
        <AggregateNgramsCard
          loading={dailyStats.isLoading}
          chartData={ngramsChartData}
          periodLabel={PERIOD_LABEL[period]}
        />
        <SpeedVsAccuracyCard
          loading={periodSessionsQuery.isPending}
          data={scatterData.data}
          wpmDomain={scatterData.wpmDomain}
          accuracyDomain={scatterData.accuracyDomain}
        />
      </div>
    </div>
  );
};
