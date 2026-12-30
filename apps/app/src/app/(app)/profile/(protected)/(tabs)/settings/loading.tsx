import type { FC } from "react";

import { LeaderboardJoinCardSkeleton } from "@/containers/LeaderboardJoinCard";

import { AccountCardSkeleton } from "./AccountCard";
import { AccountDataSkeleton } from "./AccountDataCard";
import { EmailCardSkeleton } from "./EmailCard";
import { LinkedProvidersCardSkeleton } from "./LinkedProvidersCard";
import { PasswordCardSkeleton } from "./PasswordCard";

const SettingsPage: FC = () => (
  <div className="grid grid-cols-1 gap-4 py-4 lg:grid-cols-2 lg:gap-8 lg:py-8">
    <div className="flex flex-col gap-4 lg:gap-8">
      <AccountCardSkeleton />
      <LinkedProvidersCardSkeleton />
      <AccountDataSkeleton />
    </div>
    <div className="flex flex-col gap-4 lg:gap-8">
      <EmailCardSkeleton />
      <PasswordCardSkeleton />
      <LeaderboardJoinCardSkeleton />
    </div>
  </div>
);

export default SettingsPage;
