"use client";

import type { IAuthUser } from "@keydown/schemas";
import type { FC } from "react";
import type { SubmitHandler } from "react-hook-form";

import { useForm } from "react-hook-form";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconLock } from "@tabler/icons-react";

import { ApiFetchError } from "@/api/apiError";
import { apiFetch } from "@/api/apiFetch";
import { Card } from "@/components/Card";
import { useAuth } from "@/contexts/auth";
import { logError } from "@/utils/logError";
import { notify } from "@/utils/notify";

export const PasswordCard: FC = () => {
  const { user, refreshUser } = useAuth();
  const hasPassword =
    user?.providerData.some((p) => p.providerId === "password") ?? false;

  return (
    <Card icon={IconLock} title="Password">
      {hasPassword ? <UpdatePasswordForm /> : <SetPasswordForm onSuccess={refreshUser} />}
    </Card>
  );
};

const UpdatePasswordForm: FC = () => {
  const form = useForm<IUpdatePasswordInputs>({
    defaultValues: { currentPassword: "", password: "", confirmPassword: "" },
    resolver: zodResolver(updatePasswordSchema),
  });

  const onSubmit: SubmitHandler<IUpdatePasswordInputs> = async (data) => {
    try {
      await apiFetch<IAuthUser>("/auth/password", {
        method: "POST",
        body: { currentPassword: data.currentPassword, newPassword: data.password },
      });

      notify({
        type: "success",
        data: "Password updated successfully",
      });
      form.reset();
    } catch (error) {
      if (error instanceof ApiFetchError && error.code === "unauthorized") {
        return notify({
          type: "error",
          data: "Current password is incorrect.",
        });
      }

      logError({
        error: {
          message: error instanceof Error ? error.message : String(error),
          stack: error instanceof Error ? error.stack : undefined,
        },
        context: {
          component: "PasswordCard",
          function: "onSubmit",
        },
      });

      notify({
        type: "error",
        data: "Failed to update password. Please try again.",
      });
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <fieldset className="fieldset">
        <label className="floating-label">
          <span>Current password</span>
          <input
            type="password"
            className="input w-full"
            placeholder="Current password"
            {...form.register("currentPassword")}
          />
        </label>
        <p className="text-error h-5 text-sm">
          {form.formState.errors.currentPassword?.message}
        </p>

        <label className="floating-label">
          <span>New password</span>
          <input
            type="password"
            className="input w-full"
            placeholder="New password"
            {...form.register("password")}
          />
        </label>
        <p className="text-error h-5 text-sm">
          {form.formState.errors.password?.message}
        </p>

        <label className="floating-label">
          <span>Confirm password</span>
          <input
            type="password"
            className="input w-full"
            placeholder="Confirm password"
            {...form.register("confirmPassword")}
          />
        </label>
        <p className="text-error h-5 text-sm">
          {form.formState.errors.confirmPassword?.message}
        </p>

        <button
          type="submit"
          className="btn btn-neutral btn-sm mt-1 w-full"
          disabled={form.formState.isSubmitting}
        >
          {form.formState.isSubmitting && (
            <span className="loading loading-spinner loading-xs" />
          )}
          Update password
        </button>
      </fieldset>
    </form>
  );
};

interface ISetPasswordFormProps {
  onSuccess: () => Promise<void>;
}

const SetPasswordForm: FC<ISetPasswordFormProps> = ({ onSuccess }) => {
  const form = useForm<ISetPasswordInputs>({
    defaultValues: { password: "", confirmPassword: "" },
    resolver: zodResolver(setPasswordSchema),
  });

  const onSubmit: SubmitHandler<ISetPasswordInputs> = async (data) => {
    try {
      await apiFetch<IAuthUser>("/auth/password", {
        method: "POST",
        body: { newPassword: data.password },
      });

      await onSuccess();

      notify({
        type: "success",
        data: "Password set successfully",
      });
      form.reset();
    } catch (error) {
      if (error instanceof ApiFetchError && error.code === "conflict") {
        return notify({
          type: "error",
          data: "This email is already associated with a password account.",
        });
      }

      logError({
        error: {
          message: error instanceof Error ? error.message : String(error),
          stack: error instanceof Error ? error.stack : undefined,
        },
        context: {
          component: "PasswordCard",
          function: "onSubmit",
        },
      });

      notify({
        type: "error",
        data: "Failed to set password. Please try again.",
      });
    }
  };

  return (
    <>
      <p className="text-base-content/65 text-sm">
        You&apos;re signed in with a social account. Add a password to also sign in with
        your email.
      </p>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <fieldset className="fieldset">
          <label className="floating-label">
            <span>New password</span>
            <input
              type="password"
              className="input w-full"
              placeholder="New password"
              {...form.register("password")}
            />
          </label>
          <p className="text-error h-5 text-sm">
            {form.formState.errors.password?.message}
          </p>

          <label className="floating-label">
            <span>Confirm password</span>
            <input
              type="password"
              className="input w-full"
              placeholder="Confirm password"
              {...form.register("confirmPassword")}
            />
          </label>
          <p className="text-error h-5 text-sm">
            {form.formState.errors.confirmPassword?.message}
          </p>

          <button
            type="submit"
            className="btn btn-neutral btn-sm mt-1 w-full"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting && (
              <span className="loading loading-spinner loading-xs" />
            )}
            Set password
          </button>
        </fieldset>
      </form>
    </>
  );
};

interface IUpdatePasswordInputs {
  currentPassword: string;
  password: string;
  confirmPassword: string;
}

interface ISetPasswordInputs {
  password: string;
  confirmPassword: string;
}

const updatePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

const setPasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });
