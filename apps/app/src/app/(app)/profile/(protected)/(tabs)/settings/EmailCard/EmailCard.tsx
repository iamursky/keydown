"use client";

import type { IAuthUser, IOkResponse } from "@keydown/schemas";
import type { FC } from "react";
import type { SubmitHandler } from "react-hook-form";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconMailFilled } from "@tabler/icons-react";

import { ApiFetchError } from "@/api/apiError";
import { apiFetch } from "@/api/apiFetch";
import { Card } from "@/components/Card";
import { useAuth } from "@/contexts/auth";
import { logError } from "@/utils/logError";
import { notify } from "@/utils/notify";

export const EmailCard: FC = () => {
  const { user, refreshUser } = useAuth();
  const hasPassword =
    user?.providerData.some((p) => p.providerId === "password") ?? false;

  const emailForm = useForm<IEmailInputs>({
    defaultValues: { email: "", currentPassword: "" },
    resolver: zodResolver(emailSchema),
  });

  const onSendVerificationEmail = async () => {
    try {
      await apiFetch<IOkResponse>("/auth/send-verification", { method: "POST" });

      notify({
        type: "success",
        data: "Verification email sent",
      });
    } catch (error) {
      if (error instanceof ApiFetchError && error.code === "rate_limited") {
        return notify({
          type: "error",
          data: "Too many requests. Please try again later.",
        });
      }

      logError({
        error: {
          message: error instanceof Error ? error.message : String(error),
          stack: error instanceof Error ? error.stack : undefined,
        },
        context: {
          component: "EmailCard",
          function: "onSendVerificationEmail",
        },
      });

      notify({
        type: "error",
        data: "Failed to send verification email. Please try again.",
      });
    }
  };

  const onEmailSubmit: SubmitHandler<IEmailInputs> = async (data) => {
    if (hasPassword && !data.currentPassword) {
      return emailForm.setError("currentPassword", {
        message: "Current password is required",
      });
    }

    try {
      await apiFetch<IAuthUser>("/auth/email", {
        method: "POST",
        body: {
          email: data.email,
          currentPassword: hasPassword ? data.currentPassword : undefined,
        },
      });

      await refreshUser();

      notify({
        type: "success",
        data: "Email updated successfully",
      });
      emailForm.reset();
    } catch (error) {
      if (error instanceof ApiFetchError && error.code === "conflict") {
        return emailForm.setError("email", {
          message: "Email already in use",
        });
      }

      if (error instanceof ApiFetchError && error.code === "unauthorized") {
        return emailForm.setError("currentPassword", {
          message: "Current password is incorrect",
        });
      }

      logError({
        error: {
          message: error instanceof Error ? error.message : String(error),
          stack: error instanceof Error ? error.stack : undefined,
        },
        context: {
          component: "EmailCard",
          function: "onEmailSubmit",
        },
      });

      notify({
        type: "error",
        data: "Failed to update email. Please try again.",
      });
    }
  };

  return (
    <Card icon={IconMailFilled} title="Email">
      <form onSubmit={emailForm.handleSubmit(onEmailSubmit)}>
        <fieldset className="fieldset">
          <label className="floating-label">
            <span>New email</span>
            <input
              type="email"
              className="input w-full"
              placeholder={user?.email ?? "Enter your email"}
              {...emailForm.register("email")}
            />
          </label>
          <p className="text-error h-5 text-sm">
            {emailForm.formState.errors.email?.message}
          </p>

          {hasPassword && (
            <>
              <label className="floating-label">
                <span>Current password</span>
                <input
                  type="password"
                  className="input w-full"
                  placeholder="Current password"
                  {...emailForm.register("currentPassword")}
                />
              </label>
              <p className="text-error h-5 text-sm">
                {emailForm.formState.errors.currentPassword?.message}
              </p>
            </>
          )}

          {!user?.emailVerified && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={onSendVerificationEmail}
            >
              Send verification email
            </button>
          )}

          <button
            type="submit"
            className="btn btn-neutral btn-sm mt-1 w-full"
            disabled={emailForm.formState.isSubmitting}
          >
            {emailForm.formState.isSubmitting && (
              <span className="loading loading-spinner loading-xs" />
            )}
            Update email
          </button>
        </fieldset>
      </form>
    </Card>
  );
};

interface IEmailInputs {
  email: string;
  currentPassword: string;
}

const emailSchema = z.object({
  email: z.email({ message: "Invalid email address" }),
  currentPassword: z.string(),
});
