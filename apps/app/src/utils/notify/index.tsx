import "react-toastify/ReactToastify.css";
import "./override.css";

import type { ReactNode } from "react";
import type { Id, ToastContentProps } from "react-toastify";
import type { ToastOptions } from "react-toastify";

import { clsx } from "clsx";
import { Zoom } from "react-toastify/unstyled";
import { toast } from "react-toastify/unstyled";

export function notify(options?: ToastOptions<ReactNode>): Id {
  return toast<ReactNode>(Notification, {
    autoClose: 5000,
    closeButton: false,
    closeOnClick: false,
    hideProgressBar: true,
    icon: false,
    pauseOnFocusLoss: false,
    position: "bottom-right",
    transition: Zoom,
    type: "info",
    ...options,
  });
}

function Notification({ data, toastProps, closeToast }: ToastContentProps<ReactNode>) {
  return (
    <div
      onClick={closeToast}
      className={clsx("alert w-full max-w-2xs py-2.25", {
        "alert-info": toastProps.type === "info",
        "alert-success": toastProps.type === "success",
        "alert-warning": toastProps.type === "warning",
        "alert-error": toastProps.type === "error",
      })}
    >
      {data}
    </div>
  );
}
