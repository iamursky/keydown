import type { TDailyStats, TSessionStats } from "@/types/stats";
import type { IExportDataResponse } from "@keydown/schemas";

import { toStandardWpm } from "@keydown/schemas";
import { useMutation } from "@tanstack/react-query";

import { mutationKeys } from "@/constants/mutationKeys";
import { getSessionWpm } from "@/utils/getSessionWpm";
import { logError } from "@/utils/logError";

import { apiFetch } from "./apiFetch";

export function useExportCSV() {
  return useMutation<void, Error>({
    mutationKey: mutationKeys.exportCSV,
    mutationFn: async () => {
      try {
        const data = await apiFetch<IExportDataResponse>("/data/export");

        const csv = buildCSV(data.sessions, data.dailyStats);
        triggerDownload(csv, "keydown-export.csv", "text/csv;charset=utf-8;");
      } catch (error) {
        if (error instanceof Error) {
          logError({
            error: {
              message: error.message,
              stack: error.stack,
            },
            context: { function: "exportCSV" },
          });
        }

        throw error;
      }
    },
  });
}

export function useExportJSON() {
  return useMutation<void, Error>({
    mutationKey: mutationKeys.exportJSON,
    mutationFn: async () => {
      try {
        const data = await apiFetch<IExportDataResponse>("/data/export");

        const json = JSON.stringify(
          { sessions: data.sessions, dailyStats: data.dailyStats },
          null,
          2,
        );
        triggerDownload(json, "keydown-export.json", "application/json;charset=utf-8;");
      } catch (error) {
        if (error instanceof Error) {
          logError({
            error: {
              message: error.message,
              stack: error.stack,
            },
            context: { function: "exportJSON" },
          });
        }

        throw error;
      }
    },
  });
}

function buildCSV(sessions: TSessionStats[], dailyStats: TDailyStats[]): string {
  const sessionHeaders = [
    "id",
    "date",
    "wpm",
    "accuracy",
    "totalWords",
    "totalKeystrokes",
    "correctKeystrokes",
    "duration",
  ];

  const sessionRows = sessions.map((s) => [
    s.id,
    s.localDate ?? new Date(s.timestamp).toISOString().slice(0, 10),
    getSessionWpm(s).toFixed(1),
    s.accuracy.toFixed(2),
    s.totalWords,
    s.totalKeystrokes,
    s.correctKeystrokes,
    s.duration,
  ]);

  const dailyHeaders = [
    "date",
    "sessionCount",
    "avgWpm",
    "avgAccuracy",
    "totalWords",
    "totalKeystrokes",
    "correctKeystrokes",
    "totalDuration",
  ];

  const dailyRows = dailyStats.map((d) => [
    d.date,
    d.sessionCount,
    d.sessionCount > 0
      ? (toStandardWpm(d.wpmSum, d) / d.sessionCount).toFixed(2)
      : "0.00",
    d.sessionCount > 0 ? (d.accuracySum / d.sessionCount).toFixed(2) : "0.00",
    d.totalWords,
    d.totalKeystrokes,
    d.correctKeystrokes,
    d.durationSum,
  ]);

  const sessionsCSV = [sessionHeaders, ...sessionRows]
    .map((row) => row.join(","))
    .join("\n");
  const dailyCSV = [dailyHeaders, ...dailyRows].map((row) => row.join(",")).join("\n");

  return `Sessions\n${sessionsCSV}\n\nDaily Stats\n${dailyCSV}`;
}

function triggerDownload(content: string, filename: string, type: string): void {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
