import type { TSessionStats } from "@/types/stats";

import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/constants/queryKeys";
import { useAuth } from "@/contexts/auth";
import { logError } from "@/utils/logError";

import { ApiFetchError } from "./apiError";
import { apiFetch } from "./apiFetch";

export async function getSession(sessionId: string): Promise<TSessionStats | null> {
  try {
    return await apiFetch<TSessionStats>(`/sessions/${sessionId}`);
  } catch (error) {
    if (error instanceof ApiFetchError && error.status === 404) return null;

    if (error instanceof Error) {
      logError({
        error: {
          message: error.message,
          stack: error.stack,
        },
        context: {
          function: "getSession",
          sessionId,
        },
      });
    }

    throw error;
  }
}

export function useSession(sessionId: string) {
  const { user } = useAuth();

  return useQuery({
    /* Guests view their just-finished session from the locally seeded
     * cache entry — running the queryFn would overwrite it with null on
     * the first refetch trigger after staleTime. */
    enabled: !!sessionId && !!user,
    queryKey: queryKeys.session(sessionId),
    queryFn: () => {
      if (!user) return null;
      return getSession(sessionId);
    },
  });
}
