"use client";

import type { IOkResponse } from "@keydown/schemas";
import type { FC } from "react";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { apiFetch } from "@/api/apiFetch";

export const CSRLogoutPage: FC = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    apiFetch<IOkResponse>("/auth/logout", { method: "POST" })
      .catch(() => undefined)
      .then(() => {
        queryClient.clear();
        router.push("/profile/login");
      });
  }, [queryClient, router]);

  return null;
};
