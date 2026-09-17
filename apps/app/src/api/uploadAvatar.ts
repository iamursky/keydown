import type { IAvatarUploadResponse } from "@keydown/schemas";

import { useMutation } from "@tanstack/react-query";

import { mutationKeys } from "@/constants/mutationKeys";
import { logError } from "@/utils/logError";

import { apiFetch } from "./apiFetch";

export const MAX_AVATAR_SIZE = 5 * 1024 * 1024;

export async function uploadAvatar(file: File): Promise<string> {
  if (file.size > MAX_AVATAR_SIZE) {
    throw new Error("Avatar image must be smaller than 5 MB");
  }

  try {
    const formData = new FormData();
    formData.append("file", file);

    const response = await apiFetch<IAvatarUploadResponse>("/avatar", {
      method: "POST",
      formData,
    });

    return response.photoURL;
  } catch (error) {
    if (error instanceof Error) {
      logError({
        error: {
          message: error.message,
          stack: error.stack,
        },
        context: {
          function: "uploadAvatar",
        },
      });
    }

    throw error;
  }
}

export function useUploadAvatar() {
  return useMutation<string, Error, File>({
    mutationKey: mutationKeys.uploadAvatar,
    mutationFn: uploadAvatar,
  });
}
