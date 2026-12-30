import type { FC, PropsWithChildren } from "react";

import Link from "next/link";
import { IconKeyboard } from "@tabler/icons-react";

import { LegalFooter } from "@/components/LegalFooter";
import { UserCard } from "@/containers/UserCard";

const LeaderboardLayout: FC<PropsWithChildren> = ({ children }) => (
  <div className="flex min-h-dvh w-full flex-col p-4 pb-14 xl:p-8">
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 lg:gap-8">
      <header className="flex items-center justify-between gap-4">
        <UserCard />
        <Link href="/train" className="btn btn-primary btn-sm">
          <IconKeyboard size={20} />
          <span>Start typing</span>
        </Link>
      </header>

      <main className="flex flex-1 flex-col gap-4 lg:gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold md:text-3xl">Most improved typists</h1>
          <p className="text-base-content/50 max-w-2xl">
            You compete with your own speed. The place depends on how much faster you type
            this week than in the four weeks before it. A new week starts on Monday.
          </p>
        </div>

        {children}
      </main>
    </div>
    <LegalFooter />
  </div>
);

export default LeaderboardLayout;
