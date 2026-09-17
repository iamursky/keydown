import type { TSessionStats } from "@/types/stats";

import { logError } from "@/utils/logError";

import { apiFetch } from "./apiFetch";

export async function getAllSessions(): Promise<TSessionStats[]> {
  try {
    return await apiFetch<TSessionStats[]>("/sessions/all");
  } catch (error) {
    if (error instanceof Error) {
      logError({
        error: {
          message: error.message,
          stack: error.stack,
        },
        context: {
          function: "getAllSessions",
        },
      });
    }

    throw error;
  }
}
