"use client";

import type { FC, PropsWithChildren } from "react";

import { ToastContainer } from "react-toastify/unstyled";
import { QueryClientProvider } from "@tanstack/react-query";

import { FeedbackButton } from "@/components/FeedbackButton";
import { AuthProvider } from "@/contexts/auth";
import { getQueryClient } from "@/utils/getQueryClient";

export const Providers: FC<PropsWithChildren> = ({ children }) => {
  const queryClient = getQueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        {children}
        <FeedbackButton />
      </AuthProvider>
      <ToastContainer />
    </QueryClientProvider>
  );
};
