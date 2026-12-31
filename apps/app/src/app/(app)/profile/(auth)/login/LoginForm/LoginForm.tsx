"use client";

import type { IAuthUser } from "@keydown/schemas";
import type { FC } from "react";
import type { SubmitHandler } from "react-hook-form";

import { clsx } from "clsx";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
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
  password: z.string(),
});

export const LoginForm: FC = () => {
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

  useEffect(() => {
    if (searchParams.get("error") !== "oauth_failed") return;

    notify({
      type: "error",
      data: "Sign-in was cancelled or failed. Please try again.",
    });

    const params = new URLSearchParams(searchParams);
    params.delete("error");

    const query = params.toString();
    router.replace(query ? `/profile/login?${query}` : "/profile/login");
  }, [searchParams, router]);

  const onSubmit: SubmitHandler<IInputs> = async (data) => {
    try {
      await apiFetch<IAuthUser>("/auth/login", {
        method: "POST",
        body: { email: data.email, password: data.password },
      });

      /* Full cache clear: signing in over an existing session must not
       * leak the previous account's cached queries (profile/stats keys
       * are not uid-scoped). AuthProvider refetches /auth/me right away. */
      queryClient.clear();
      router.push(next);
    } catch (error) {
      if (process.env.NODE_ENV !== "production") {
        console.log("Login error:", error instanceof Error ? error.message : error);
      }

      if (error instanceof ApiFetchError && error.code === "unauthorized") {
        return setError("email", {
          type: "manual",
          message: "Invalid email or password",
        });
      }

      if (error instanceof ApiFetchError && error.code === "rate_limited") {
        return notify({
          type: "error",
          data: "Too many attempts, try again later",
        });
      }

      logError({
        error: {
          message: error instanceof Error ? error.message : String(error),
          stack: error instanceof Error ? error.stack : undefined,
        },
        context: {
          component: "LoginForm",
          function: "onSubmit",
        },
      });

      notify({
        type: "error",
        data: "An error occurred during login. We are already working on it. Please try again later.",
      });
    }
  };

  return (
    <fieldset className="fieldset bg-base-100 rounded-box w-full max-w-sm p-6 text-base">
      <legend className="sr-only">Login</legend>

      <a
        className="btn btn-soft mb-4 w-full"
        href={`/api/auth/oauth/google/start?next=${encodeURIComponent(next)}`}
      >
        <IconBrandGoogleFilled />
        Log in with Google
      </a>

      <a
        className="btn btn-soft mb-4 w-full"
        href={`/api/auth/oauth/github/start?next=${encodeURIComponent(next)}`}
      >
        <IconBrandGithubFilled />
        Log in with GitHub
      </a>

      <form onSubmit={handleSubmit(onSubmit)}>
        <fieldset className="fieldset mt-3">
          <label className="floating-label">
            <span>Email</span>
            <input
              type="email"
              className="input w-full"
              placeholder="Email"
              {...register("email")}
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
              {...register("password")}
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
          Login
        </button>

        <p className="text-base-content/65 mt-2 text-center text-sm">
          Don&apos;t have an account?{" "}
          <a href={`/profile/register?next=${encodeURIComponent(next)}`} className="link">
            Register
          </a>
        </p>
      </form>
    </fieldset>
  );
};
