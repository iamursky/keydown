import type { IOkResponse } from "@keydown/schemas";

import { useMutation } from "@tanstack/react-query";

import { mutationKeys } from "@/constants/mutationKeys";
import { logError } from "@/utils/logError";

import { ApiFetchError } from "./apiError";
import { apiFetch } from "./apiFetch";

export interface IDeleteAccountParams {
  currentPassword?: string;
}

export async function deleteUser(params: IDeleteAccountParams): Promise<void> {
  try {
    await apiFetch<IOkResponse>("/auth/delete-account", {
      method: "POST",
      body: params,
    });
  } catch (error) {
    if (error instanceof Error) {
      logError({
        error: {
          message: error.message,
          stack: error.stack,
        },
        context: {
          function: "deleteUser",
        },
      });
    }

    throw error;
  }
}

export function useDeleteUser() {
  return useMutation<void, ApiFetchError, IDeleteAccountParams>({
    mutationKey: mutationKeys.deleteUser,
    mutationFn: deleteUser,
  });
}
