import type { FC, PropsWithChildren } from "react";

import Link from "next/link";
import { IconKeyboard } from "@tabler/icons-react";

import { LegalFooter } from "@/components/LegalFooter";
import { AppHeader } from "@/containers/AppHeader";

const LeaderboardLayout: FC<PropsWithChildren> = ({ children }) => (
  <div className="flex min-h-dvh w-full flex-col p-4 pb-14 md:px-8 md:py-5">
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 lg:gap-8">
      <AppHeader>
        <Link href="/train" aria-label="Start typing" className="btn btn-primary btn-sm">
          <IconKeyboard size={20} />
          <span className="hidden sm:inline">Start typing</span>
        </Link>
      </AppHeader>

      <main className="flex flex-1 flex-col gap-4 lg:gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Most improved typists
          </h1>
          <p className="text-base-content/65 max-w-2xl">
            You compete with your own speed. The place depends on how much faster you type
            this week than in the four weeks before it. A new week starts on Monday.
          </p>
        </div>

        {children}
      </main>
    </div>
    <div className="mt-8">
      <LegalFooter />
    </div>
  </div>
);

export default LeaderboardLayout;
