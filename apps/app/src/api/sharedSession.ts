import type { TSessionStats } from "@/types/stats";
import type { ISharedSession, IShareSessionResponse } from "@keydown/schemas";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { mutationKeys } from "@/constants/mutationKeys";
import { queryKeys } from "@/constants/queryKeys";
import { useAuth } from "@/contexts/auth";

import { ApiFetchError } from "./apiError";
import { apiFetch } from "./apiFetch";

export type { ISharedSession };

export async function getSharedSession(shortId: string): Promise<ISharedSession | null> {
  try {
    return await apiFetch<ISharedSession>(`/shared/${shortId}`);
  } catch (error) {
    if (error instanceof ApiFetchError && error.status === 404) return null;

    throw error;
  }
}

export function useSharedSession(shortId: string) {
  return useQuery({
    queryKey: queryKeys.sharedSession(shortId),
    queryFn: () => getSharedSession(shortId),
  });
}

export function useShareSession() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: mutationKeys.shareSession,
    mutationFn: async (session: TSessionStats) => {
      if (!user) return null;

      if (session.sharedShortId) return session.sharedShortId;

      const response = await apiFetch<IShareSessionResponse>(
        `/sessions/${session.id}/share`,
        { method: "POST" },
      );

      queryClient.setQueryData<TSessionStats | null>(
        queryKeys.session(session.id),
        (prev) => (prev ? { ...prev, sharedShortId: response.shortId } : prev),
      );

      return response.shortId;
    },
  });
}
