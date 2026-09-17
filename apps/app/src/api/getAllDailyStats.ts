import type { TDailyStats } from "@/types/stats";

import { logError } from "@/utils/logError";

import { apiFetch } from "./apiFetch";

export async function getAllDailyStats(): Promise<TDailyStats[]> {
  try {
    return await apiFetch<TDailyStats[]>("/stats/daily/all");
  } catch (error) {
    if (error instanceof Error) {
      logError({
        error: {
          message: error.message,
          stack: error.stack,
        },
        context: {
          function: "getAllDailyStats",
        },
      });
    }

    throw error;
  }
}
