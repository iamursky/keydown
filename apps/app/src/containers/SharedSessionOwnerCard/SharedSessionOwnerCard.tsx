"use client";

import type { FC } from "react";

import Image from "next/image";

import { SharedSessionOwnerCardSkeleton } from "./SharedSessionOwnerCardSkeleton";

interface ISharedSessionOwnerCardProps {
  loading?: boolean;
  displayName: string | null;
  photoURL: string | null;
}

export const SharedSessionOwnerCard: FC<ISharedSessionOwnerCardProps> = ({
  loading,
  displayName,
  photoURL,
}) => {
  if (loading) return <SharedSessionOwnerCardSkeleton />;

  const name = displayName?.trim() || "Anonymous";
  const initials = getInitials(name);

  return (
    <div className="flex items-center gap-3">
      <div className={`avatar${photoURL ? "" : "placeholder"}`} aria-hidden="true">
        <div className="bg-base-100 text-base-content flex h-10 w-10 items-center justify-center overflow-hidden rounded-md">
          {photoURL ? (
            <Image
              src={photoURL}
              alt=""
              width={40}
              height={40}
              className="object-cover"
            />
          ) : (
            <span className="text-xl font-bold uppercase">{initials}</span>
          )}
        </div>
      </div>
      <div className="flex flex-col gap-1 leading-none">
        <p className="font-bold">{name}</p>
        <p className="text-base-content/50 text-xs">Session owner</p>
      </div>
    </div>
  );
};

function getInitials(name: string): string {
  const parts = name.split(/\s+/);
  return parts.length === 1
    ? parts[0].slice(0, 2).toUpperCase()
    : (parts[0][0] + parts[1][0]).toUpperCase();
}
