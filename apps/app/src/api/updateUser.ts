import type { IAuthUser } from "@keydown/schemas";

import { useMutation } from "@tanstack/react-query";

import { mutationKeys } from "@/constants/mutationKeys";
import { useAuth } from "@/contexts/auth";
import { logError } from "@/utils/logError";

import { apiFetch } from "./apiFetch";

type TUpdateUserData = Partial<Pick<IAuthUser, "displayName" | "photoURL">>;

export async function updateUser(data: TUpdateUserData): Promise<IAuthUser> {
  try {
    return await apiFetch<IAuthUser>("/auth/profile", {
      method: "PATCH",
      body: data,
    });
  } catch (error) {
    if (error instanceof Error) {
      logError({
        error: {
          message: error.message,
          stack: error.stack,
        },
        context: {
          function: "updateUser",
          data: JSON.stringify(data),
        },
      });
    }

    throw error;
  }
}

export function useUpdateUser() {
  const { refreshUser } = useAuth();

  return useMutation<IAuthUser, Error, TUpdateUserData>({
    mutationKey: mutationKeys.updateUser,
    mutationFn: updateUser,
    onSettled: refreshUser,
  });
}
