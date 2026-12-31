import type { TUpdateProfile, TUserProfile } from "@/types/profile";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { mutationKeys } from "@/constants/mutationKeys";
import { queryKeys } from "@/constants/queryKeys";
import { logError } from "@/utils/logError";

import { isUnauthorizedError } from "./apiError";
import { apiFetch } from "./apiFetch";

export async function updateProfile(data: TUpdateProfile): Promise<TUserProfile> {
  try {
    return await apiFetch<TUserProfile>("/profile", {
      method: "PATCH",
      body: data,
    });
  } catch (error) {
    // A missing/expired session is an expected state, not a bug worth reporting.
    if (error instanceof Error && !isUnauthorizedError(error)) {
      logError({
        error: {
          message: error.message,
          stack: error.stack,
        },
        context: {
          function: "updateProfile",
          data: JSON.stringify(data),
        },
      });
    }

    throw error;
  }
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: mutationKeys.updateProfile,
    mutationFn: updateProfile,
    /* Show the new values at once: the trainer reacts to them immediately. */
    onMutate: async (data) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.userProfile() });
      queryClient.setQueryData<TUserProfile | null>(
        queryKeys.userProfile(),
        (profile) => profile && { ...profile, ...data },
      );
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.userProfile(),
      });
    },
  });
}
