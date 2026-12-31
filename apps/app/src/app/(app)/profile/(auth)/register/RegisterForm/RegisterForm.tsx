"use client";

import type { IAuthUser } from "@keydown/schemas";
import type { FC } from "react";
import type { SubmitHandler } from "react-hook-form";

import { clsx } from "clsx";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconBrandGithubFilled, IconBrandGoogleFilled } from "@tabler/icons-react";
import { useQueryClient } from "@tanstack/react-query";

import { ApiFetchError } from "@/api/apiError";
import { apiFetch } from "@/api/apiFetch";
import { logError } from "@/utils/logError";
import { notify } from "@/utils/notify";
import { sanitizeNextPath } from "@/utils/sanitizeNextPath";

interface IInputs {
  email: string;
  password: string;
}

const schema = z.object({
  email: z.email({ message: "Invalid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
});

export const RegisterForm: FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const next = sanitizeNextPath(searchParams.get("next"), "/train");

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<IInputs>({
    defaultValues: {
      email: "",
      password: "",
    },
    resolver: zodResolver(schema),
  });

  const onSubmit: SubmitHandler<IInputs> = async (data) => {
    try {
      await apiFetch<IAuthUser>("/auth/register", {
        method: "POST",
        body: { email: data.email, password: data.password },
      });

      /* Full cache clear: registering over an existing session must not
       * leak the previous account's cached queries. */
      queryClient.clear();
      router.push(next);
    } catch (error) {
      if (process.env.NODE_ENV !== "production") {
        console.log("Register error:", error instanceof Error ? error.message : error);
      }

      if (error instanceof ApiFetchError && error.code === "conflict") {
        return setError("email", {
          type: "manual",
          message: "An account with this email already exists",
        });
      }

      if (error instanceof ApiFetchError && error.code === "invalid_request") {
        return setError("password", {
          type: "manual",
          message: error.message,
        });
      }

      logError({
        error: {
          message: error instanceof Error ? error.message : String(error),
          stack: error instanceof Error ? error.stack : undefined,
        },
        context: {
          component: "RegisterForm",
          function: "onSubmit",
        },
      });

      notify({
        type: "error",
        data: "KeyDown couldn't create your account because of a server problem. Try again in a few minutes.",
      });
    }
  };

  return (
    <fieldset className="fieldset bg-base-100 rounded-box w-full max-w-sm p-6 text-base">
      <legend className="sr-only">Register</legend>

      <a
        className="btn btn-soft mb-4 w-full"
        href={`/api/auth/oauth/google/start?next=${encodeURIComponent(next)}`}
      >
        <IconBrandGoogleFilled />
        Register with Google
      </a>

      <a
        className="btn btn-soft mb-4 w-full"
        href={`/api/auth/oauth/github/start?next=${encodeURIComponent(next)}`}
      >
        <IconBrandGithubFilled />
        Register with GitHub
      </a>

      <form onSubmit={handleSubmit(onSubmit)}>
        <fieldset className="fieldset mt-3">
          <label className="floating-label">
            <span>Email</span>
            <input
              type="email"
              className="input w-full"
              placeholder="Email"
              {...register("email", { required: true })}
            />
          </label>
          <p className="text-error h-5">{errors.email?.message}</p>
        </fieldset>

        <fieldset className="fieldset mt-1">
          <label className="floating-label">
            <span>Password</span>
            <input
              type="password"
              className="input w-full"
              placeholder="Password"
              {...register("password", { required: true })}
            />
          </label>
          <p className="text-error h-5">{errors.password?.message}</p>
        </fieldset>

        <button
          type="submit"
          disabled={isSubmitting}
          className={clsx("btn btn-primary mt-2 w-full", {
            "btn-disabled": Object.keys(errors).length > 0,
          })}
        >
          {isSubmitting && <span className="loading loading-spinner" />}
          Register
        </button>

        <p className="text-base-content/65 mt-2 text-center text-sm">
          Already have an account?{" "}
          <a href={`/profile/login?next=${encodeURIComponent(next)}`} className="link">
            Login
          </a>
        </p>
      </form>
    </fieldset>
  );
};
