import type { ILeaderboardMeResponse, ILeaderboardResponse } from "@keydown/schemas";

import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/constants/queryKeys";
import { useAuth } from "@/contexts/auth";

import { apiFetch } from "./apiFetch";

export function useLeaderboard() {
  return useQuery({
    queryKey: queryKeys.leaderboard(),
    queryFn: () => apiFetch<ILeaderboardResponse>("/leaderboard"),
  });
}

/** The signed-in user's own numbers. */
export function useLeaderboardMe() {
  const { user } = useAuth();

  return useQuery({
    enabled: !!user,
    queryKey: queryKeys.leaderboardMe(),
    queryFn: () => apiFetch<ILeaderboardMeResponse>("/leaderboard/me"),
  });
}
