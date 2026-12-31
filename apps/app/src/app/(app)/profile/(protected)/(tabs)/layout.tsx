import type { FC, PropsWithChildren } from "react";

import Link from "next/link";
import { IconKeyboard } from "@tabler/icons-react";

import { LegalFooter } from "@/components/LegalFooter";
import { AppHeader } from "@/containers/AppHeader";
import { ProfileTabs } from "@/containers/ProfileTabs";

import { KeyboardShortcuts } from "./shortcuts";

const TabsLayout: FC<PropsWithChildren> = ({ children }) => (
  <div className="flex min-h-dvh w-full flex-col p-4 pb-14 md:px-8 md:py-5">
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <AppHeader>
        <Link href="/train" aria-label="Start typing" className="btn btn-primary btn-sm">
          <IconKeyboard size={20} />
          <span className="hidden sm:inline">Start typing</span>
        </Link>
      </AppHeader>
      <ProfileTabs />
    </div>
    <div className="mx-auto w-full max-w-5xl flex-1">{children}</div>
    <LegalFooter />
    <KeyboardShortcuts />
  </div>
);

export default TabsLayout;
