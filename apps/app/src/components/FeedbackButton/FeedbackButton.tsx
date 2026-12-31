"use client";

import type { IOkResponse, TFeedbackBody } from "@keydown/schemas";
import type { FC } from "react";
import type { SubmitHandler } from "react-hook-form";

import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconCircleCheckFilled, IconMessageCircle, IconX } from "@tabler/icons-react";

import { apiFetch } from "@/api/apiFetch";
import { useAuth } from "@/contexts/auth";
import { logError } from "@/utils/logError";
import { notify } from "@/utils/notify";

interface IInputs {
  name: string;
  email: string;
  message: string;
}

const schema = z.object({
  name: z.string().trim().max(120, { message: "Name is too long" }),
  email: z.union([z.literal(""), z.email({ message: "Invalid email address" })]),
  message: z
    .string()
    .trim()
    .min(5, { message: "Please write at least a few words" })
    .max(2000, { message: "Feedback is too long" }),
});

export const FeedbackButton: FC = () => {
  const { user } = useAuth();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<IInputs>({
    defaultValues: { name: "", email: "", message: "" },
    resolver: zodResolver(schema),
  });

  const openDialog = () => {
    setSubmitted(false);
    reset({
      name: user?.displayName ?? "",
      email: user?.email ?? "",
      message: "",
    });
    dialogRef.current?.showModal();
  };

  const closeDialog = () => {
    dialogRef.current?.close();
  };

  const onSubmit: SubmitHandler<IInputs> = async (data) => {
    try {
      const url = typeof window !== "undefined" ? window.location.href : "";
      const userAgent = typeof navigator !== "undefined" ? navigator.userAgent : "";

      const body: TFeedbackBody = {
        message: data.message,
        ...(data.name ? { name: data.name } : {}),
        ...(data.email ? { email: data.email } : {}),
        ...(url ? { url } : {}),
        ...(userAgent ? { userAgent } : {}),
      };

      await apiFetch<IOkResponse>("/feedback", {
        method: "POST",
        body,
      });

      setSubmitted(true);
      reset();

      notify({
        type: "success",
        data: "Thanks! Your feedback has been sent.",
      });
    } catch (error) {
      const err = error as Error;

      logError({
        error: { message: err.message, stack: err.stack },
        context: { component: "FeedbackButton", function: "onSubmit" },
      });

      notify({
        type: "error",
        data: "Couldn't send feedback. Please try again later.",
      });
    }
  };

  return (
    <>
      <button
        type="button"
        aria-label="Leave feedback"
        onClick={openDialog}
        className="btn btn-circle bg-base-100 border-base-content/20 text-base-content fixed right-4 bottom-4 z-40"
      >
        <IconMessageCircle size={24} aria-hidden="true" />
      </button>

      <dialog ref={dialogRef} className="modal">
        <div className="modal-box">
          <button
            type="button"
            aria-label="Close"
            onClick={closeDialog}
            className="btn btn-sm btn-circle btn-ghost absolute top-2 right-2"
          >
            <IconX size={16} aria-hidden="true" />
          </button>

          <h3 className="text-lg font-semibold">Leave feedback</h3>

          <p className="text-base-content/65 mt-1 text-sm">
            Found a bug, have a feature request, or just want to say hi? We read
            everything.
          </p>

          {submitted ? (
            <div className="mt-6 flex flex-col gap-4">
              <p className="text-base-content flex items-center gap-2">
                <IconCircleCheckFilled
                  size={20}
                  className="text-success"
                  aria-hidden="true"
                />
                Thanks for your feedback!
              </p>

              <div className="modal-action">
                <button type="button" className="btn btn-neutral" onClick={closeDialog}>
                  Close
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="mt-4">
              <fieldset className="fieldset">
                <label className="floating-label">
                  <span>Name (optional)</span>
                  <input
                    type="text"
                    {...register("name")}
                    className="input w-full"
                    placeholder="Name (optional)"
                    autoComplete="name"
                  />
                </label>
                <p className="text-error h-5 text-sm">{errors.name?.message}</p>
              </fieldset>

              <fieldset className="fieldset">
                <label className="floating-label">
                  <span>Email (optional)</span>
                  <input
                    type="email"
                    {...register("email")}
                    className="input w-full"
                    placeholder="Email (optional)"
                    autoComplete="email"
                  />
                </label>
                <p className="text-error h-5 text-sm">{errors.email?.message}</p>
              </fieldset>

              <fieldset className="fieldset">
                <label className="floating-label">
                  <span>Message</span>
                  <textarea
                    {...register("message")}
                    className="textarea h-32 w-full"
                    placeholder="Tell us what's on your mind..."
                  />
                </label>
                <p className="text-error h-5 text-sm">{errors.message?.message}</p>
              </fieldset>

              <div className="modal-action">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={closeDialog}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>

                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {isSubmitting && <span className="loading loading-spinner" />}
                  Send feedback
                </button>
              </div>
            </form>
          )}
        </div>

        <form method="dialog" className="modal-backdrop">
          <button>close</button>
        </form>
      </dialog>
    </>
  );
};
