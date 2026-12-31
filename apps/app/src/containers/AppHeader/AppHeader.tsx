import type { FC, PropsWithChildren } from "react";

import { Logo } from "@/components/Logo";
import { UserCard } from "@/containers/UserCard";

/** The top of every page but the trainer. Children are the actions of the page. */
export const AppHeader: FC<PropsWithChildren> = ({ children }) => (
  <header className="flex items-center justify-between gap-4">
    <Logo />
    <div className="flex items-center gap-3 md:gap-5">
      <UserCard />
      {children}
    </div>
  </header>
);
