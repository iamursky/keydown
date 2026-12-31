import type { FC, PropsWithChildren } from "react";

import { Logo } from "@/components/Logo";
import { UserCardSkeleton } from "@/containers/UserCard";

export const AppHeaderSkeleton: FC<PropsWithChildren> = ({ children }) => (
  <header className="flex items-center justify-between gap-4">
    <Logo />
    <div className="flex items-center gap-3 md:gap-5">
      <UserCardSkeleton />
      {children}
    </div>
  </header>
);
