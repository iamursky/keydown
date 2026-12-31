"use client";

import type { FC, ReactNode } from "react";

import { useAuth } from "@/contexts/auth";

interface IVisibleOnlyToSignedInProps {
  children: ReactNode;
  /** The request has a session cookie. Used until the user is known, so nothing jumps. */
  hasSession: boolean;
}

export const VisibleOnlyToSignedIn: FC<IVisibleOnlyToSignedInProps> = ({
  children,
  hasSession,
}) => {
  const { user, loading } = useAuth();

  const isSignedIn = loading ? hasSession : !!user;

  if (!isSignedIn) return null;

  return <>{children}</>;
};
