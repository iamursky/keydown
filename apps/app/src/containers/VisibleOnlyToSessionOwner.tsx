"use client";

import type { FC, ReactNode } from "react";

import { useParams } from "next/navigation";

import { useSharedSession } from "@/api/sharedSession";
import { useAuth } from "@/contexts/auth";

interface IOwnCardProps {
  children: ReactNode;
}

type TTrainerSessionPageParams = {
  sharedSessionId: string;
};

export const VisibleOnlyToSessionOwner: FC<IOwnCardProps> = ({ children }) => {
  const { user } = useAuth();

  const { sharedSessionId } = useParams<TTrainerSessionPageParams>();
  const sharedSession = useSharedSession(sharedSessionId);

  const isOwnSession = !!user && sharedSession.data?.uid === user.uid;

  if (!isOwnSession) return null;

  return <>{children}</>;
};
