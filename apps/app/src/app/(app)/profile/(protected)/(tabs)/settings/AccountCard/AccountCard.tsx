"use client";

import type { IMenuItem } from "@/components/Menu";
import type { ChangeEvent, FC } from "react";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  IconDownloadFilled,
  IconPencilFilled,
  IconTrash,
  IconUser,
} from "@tabler/icons-react";
import { useQueryClient } from "@tanstack/react-query";

import { ApiFetchError } from "@/api/apiError";
import { useDeleteUser } from "@/api/deleteUser";
import { useUpdateUser } from "@/api/updateUser";
import { MAX_AVATAR_SIZE, useUploadAvatar } from "@/api/uploadAvatar";
import { Card } from "@/components/Card";
import { Menu } from "@/components/Menu";
import { useAuth } from "@/contexts/auth";
import { useServerState } from "@/hooks/useServerState";
import { logError } from "@/utils/logError";
import { notify } from "@/utils/notify";

export const AccountCard: FC = () => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const updateUser = useUpdateUser();
  const uploadAvatar = useUploadAvatar();
  const deleteUser = useDeleteUser();

  const [currentPassword, setCurrentPassword] = useState("");
  const hasPassword =
    user?.providerData.some((p) => p.providerId === "password") ?? false;

  const [name, setName] = useServerState(user?.displayName ?? "", (displayName) =>
    /* "" -> null: the API deletes the attribute on null; empty strings
     * fail schema validation (photoURL is z.url().nullable()). */
    updateUser.mutate({ displayName: displayName || null }),
  );

  const [avatar, setAvatar] = useServerState(user?.photoURL ?? "", (photoURL) =>
    updateUser.mutate({ photoURL: photoURL || null }),
  );

  const onAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (file.size > MAX_AVATAR_SIZE) {
      return notify({
        type: "error",
        data: "Avatar image must be smaller than 5 MB",
      });
    }

    uploadAvatar.mutate(file, {
      onSuccess: (url) => setAvatar(url),
      onError: (error) => {
        logError({
          error: {
            message: error.message,
            stack: error.stack,
          },
          context: {
            component: "AccountCard",
            function: "onAvatarChange",
          },
        });

        notify({
          type: "error",
          data: "Failed to upload avatar. Please try again.",
        });
      },
    });
  };

  const handleMenuItemSelect = (item: IMenuItem) => {
    if (item.id === "delete_account") {
      dialogRef.current?.showModal();
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await deleteUser.mutateAsync({
        currentPassword: hasPassword ? currentPassword : undefined,
      });

      queryClient.clear();
      router.push("/profile/login");
    } catch (error) {
      if (error instanceof ApiFetchError && error.code === "unauthorized") {
        return notify({
          type: "error",
          data: "Current password is incorrect.",
        });
      }

      if (error instanceof ApiFetchError && error.code === "invalid_request") {
        return notify({
          type: "error",
          data: error.message,
        });
      }

      notify({ type: "error", data: "Failed to delete account. Please try again." });
    }
  };

  return (
    <Card icon={IconUser} title="Account">
      <fieldset className="fieldset">
        <div className="flex w-full items-start gap-2 lg:gap-4">
          <div className="flex flex-col items-center gap-1">
            <label className="group cursor-pointer">
              <div className="avatar avatar-placeholder">
                <div className="bg-base-300 relative h-12.5 w-12.5 rounded-md">
                  {uploadAvatar.isPending ? (
                    <span className="loading loading-spinner loading-sm" />
                  ) : avatar ? (
                    <Image
                      src={avatar}
                      alt="Avatar"
                      fill
                      sizes="56px"
                      className="object-cover"
                      unoptimized={avatar.startsWith("data:")}
                    />
                  ) : (
                    <IconDownloadFilled size={20} className="text-base-content/50" />
                  )}
                  <div className="bg-base-300/50 absolute inset-0 flex items-center justify-center rounded-full opacity-0 transition-opacity group-hover:opacity-100">
                    <IconPencilFilled size={18} className="text-base-content" />
                  </div>
                </div>
              </div>
              <input
                type="file"
                className="hidden"
                accept="image/*"
                onChange={onAvatarChange}
              />
            </label>
            {avatar && (
              <button
                type="button"
                className="btn btn-ghost btn-xs text-base-content/50 h-auto min-h-0 p-0"
                onClick={() => setAvatar("")}
              >
                Remove
              </button>
            )}
          </div>

          <label className="floating-label flex-1">
            <span>Name</span>
            <input
              type="text"
              className="input w-full"
              placeholder="Name"
              value={name ?? ""}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
        </div>
      </fieldset>

      <div className="border-base-content/30 border-t pt-2">
        <Menu items={MENU_ITEMS} onSelect={handleMenuItemSelect} />
      </div>

      <dialog ref={dialogRef} className="modal" onClose={() => setCurrentPassword("")}>
        <div className="modal-box">
          <h3 className="text-lg font-bold">Delete account</h3>
          <p className="text-base-content/70 mt-2 text-sm">
            This will permanently delete your account and all associated data. This action
            cannot be undone.
          </p>
          {hasPassword && (
            <input
              type="password"
              className="input input-sm mt-2 w-full"
              placeholder="Current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          )}
          <div className="modal-action">
            <form method="dialog">
              <button className="btn btn-ghost btn-sm" disabled={deleteUser.isPending}>
                Cancel
              </button>
            </form>
            <button
              className="btn btn-error btn-sm"
              disabled={deleteUser.isPending}
              onClick={handleDeleteAccount}
            >
              {deleteUser.isPending && (
                <span className="loading loading-spinner loading-xs" />
              )}
              Delete account
            </button>
          </div>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button disabled={deleteUser.isPending}>close</button>
        </form>
      </dialog>
    </Card>
  );
};

const MENU_ITEMS: IMenuItem[] = [
  {
    id: "delete_account",
    label: "Delete account",
    icon: IconTrash,
    color: "error",
  },
];
