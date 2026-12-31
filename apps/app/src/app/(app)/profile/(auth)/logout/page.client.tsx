"use client";

import type { IOkResponse } from "@keydown/schemas";
import type { FC } from "react";

import { useEffect } from "react";

import { apiFetch } from "@/api/apiFetch";
import { openAsNewUser } from "@/utils/openAsNewUser";

export const CSRLogoutPage: FC = () => {
  useEffect(() => {
    apiFetch<IOkResponse>("/auth/logout", { method: "POST" })
      .catch(() => undefined)
      .then(() => {
        openAsNewUser("/profile/login");
      });
  }, []);

  return null;
};
