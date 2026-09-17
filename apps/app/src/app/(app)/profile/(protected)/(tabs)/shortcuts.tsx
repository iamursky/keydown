"use client";

import type { FC } from "react";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export const KeyboardShortcuts: FC = () => {
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const uppercaseKey = event.key.toUpperCase();
      if (uppercaseKey === "ESCAPE") router.push("/train");
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [router]);

  return null;
};
