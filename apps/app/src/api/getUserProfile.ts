import type { TUserProfile } from "@/types/profile";

import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/constants/queryKeys";
import { useAuth } from "@/contexts/auth";

import { ApiFetchError } from "./apiError";
import { apiFetch } from "./apiFetch";

export async function getUserProfile(): Promise<TUserProfile | null> {
  try {
    return await apiFetch<TUserProfile>("/profile");
  } catch (error) {
    if (error instanceof ApiFetchError && error.status === 404) return null;

    throw error;
  }
}

export function useUserProfile() {
  const { user } = useAuth();

  return useQuery({
    enabled: !!user,
    queryKey: queryKeys.userProfile(),
    queryFn: () => {
      if (!user) return null;
      return getUserProfile();
    },
  });
}
