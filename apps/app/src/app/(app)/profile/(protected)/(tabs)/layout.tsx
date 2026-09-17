import type { FC, PropsWithChildren } from "react";

import Link from "next/link";
import { IconKeyboard } from "@tabler/icons-react";

import { LegalFooter } from "@/components/LegalFooter";
import { UserCard } from "@/containers/UserCard";

import { ProfileTabs } from "./ProfileTabs";
import { KeyboardShortcuts } from "./shortcuts";

const TabsLayout: FC<PropsWithChildren> = ({ children }) => (
  <div className="flex min-h-dvh w-full flex-col p-4 pb-14 xl:p-8">
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <UserCard />
        <Link href="/train" className="btn btn-primary btn-sm">
          <IconKeyboard size={20} />
          <span>Start typing</span>
        </Link>
      </div>
      <ProfileTabs />
    </div>
    <div className="mx-auto w-full max-w-5xl flex-1">{children}</div>
    <LegalFooter />
    <KeyboardShortcuts />
  </div>
);

export default TabsLayout;
