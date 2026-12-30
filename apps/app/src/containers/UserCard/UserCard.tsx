"use client";

import type { FC } from "react";

import Image from "next/image";
import Link from "next/link";

import { StreakBadge } from "@/containers/StreakBadge";
import { useAuth } from "@/contexts/auth";
import { getUserInitials } from "@/utils/getUserInitials";
import { getUserName } from "@/utils/getUserName";

import { UserCardSkeleton } from "./UserCardSkeleton";

export const UserCard: FC = () => {
  const { user, loading } = useAuth();

  return loading ? (
    <UserCardSkeleton />
  ) : user ? (
    <Link
      aria-label="Profile"
      href="/profile/statistics"
      className="group outline-0"
      onKeyDown={(e) => e.preventDefault()}
    >
      <div className="flex items-center gap-3">
        <div className={`avatar${user.photoURL ? "" : "placeholder"}`} aria-hidden="true">
          <div className="bg-base-100 text-base-content flex h-10 w-10 items-center justify-center overflow-hidden rounded-md">
            {user.photoURL ? (
              <Image
                src={user.photoURL}
                alt=""
                width={40}
                height={40}
                className="object-cover"
              />
            ) : (
              <span className="text-xl font-bold uppercase">{getUserInitials(user)}</span>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-1 leading-none">
          <p className="font-bold">{getUserName(user)}</p>
          <p className="text-base-content/50 text-xs">{user.email}</p>
        </div>
        <StreakBadge />
      </div>
    </Link>
  ) : (
    <Link
      href="/profile/login"
      aria-label="Log in"
      className="btn btn-ghost text-base-content/50 hover:bg-primary/30 hover:text-primary h-10"
    >
      Log in
    </Link>
  );
};
