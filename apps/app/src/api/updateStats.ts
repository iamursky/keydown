import type { TSessionStats } from "@/types/stats";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { mutationKeys } from "@/constants/mutationKeys";
import { queryKeys } from "@/constants/queryKeys";
import { useAuth } from "@/contexts/auth";
import { logError } from "@/utils/logError";

import { apiFetch } from "./apiFetch";

interface ICreateSessionResponse {
  id: string;
}

export async function updateStats(data: TSessionStats): Promise<string> {
  try {
    const response = await apiFetch<ICreateSessionResponse>("/sessions", {
      method: "POST",
      body: data,
    });

    return response.id;
  } catch (error) {
    if (error instanceof Error) {
      logError({
        error: {
          message: error.message,
          stack: error.stack,
        },
        context: {
          function: "updateStats",
          data: JSON.stringify(data),
        },
      });
    }

    throw error;
  }
}

export function useUpdateStats() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: mutationKeys.updateStats,
    mutationFn: async (data: TSessionStats) => {
      if (!user) return null;

      return updateStats(data);
    },
    onSuccess: () => {
      /* Not awaited: a slow refetch must not delay the redirect to results. */
      void queryClient.invalidateQueries({ queryKey: queryKeys.allDailyStats() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.userProfile() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.leaderboard() });
    },
  });
}
