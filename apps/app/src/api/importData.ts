import type { TDailyStats, TSessionStats } from "@/types/stats";
import type { IOkResponse } from "@keydown/schemas";

import { useMutation } from "@tanstack/react-query";

import { mutationKeys } from "@/constants/mutationKeys";
import { DailyStatsSchema, SessionStatsSchema } from "@/types/stats";
import { logError } from "@/utils/logError";

import { apiFetch } from "./apiFetch";

interface IImportPayload {
  sessions: TSessionStats[];
  dailyStats: TDailyStats[];
}

export async function importData(payload: IImportPayload): Promise<void> {
  await apiFetch<IOkResponse>("/data/import", {
    method: "POST",
    body: payload,
  });
}

export function useImportData() {
  return useMutation<void, Error, File>({
    mutationKey: mutationKeys.importData,
    mutationFn: async (file) => {
      try {
        const text = await file.text();
        const raw: unknown = JSON.parse(text);

        if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
          throw new Error("Invalid format: expected { sessions, dailyStats }");
        }

        const payload = raw as Record<string, unknown>;

        if (!Array.isArray(payload.sessions) || !Array.isArray(payload.dailyStats)) {
          throw new Error("Invalid format: expected { sessions, dailyStats }");
        }

        const sessions = payload.sessions.map((item) => SessionStatsSchema.parse(item));
        const dailyStats = payload.dailyStats.map((item) => DailyStatsSchema.parse(item));

        await importData({ sessions, dailyStats });
      } catch (error) {
        if (error instanceof Error) {
          logError({
            error: {
              message: error.message,
              stack: error.stack,
            },
            context: { function: "importData" },
          });
        }

        throw error;
      }
    },
  });
}
