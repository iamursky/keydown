import type { FC } from "react";

import { LeaderboardJoinCardSkeleton } from "@/containers/LeaderboardJoinCard";

import { AccountCardSkeleton } from "./AccountCard";
import { AccountDataSkeleton } from "./AccountDataCard";
import { EmailCardSkeleton } from "./EmailCard";
import { LinkedProvidersCardSkeleton } from "./LinkedProvidersCard";
import { PasswordCardSkeleton } from "./PasswordCard";

const SettingsPage: FC = () => (
  <div className="grid grid-cols-1 gap-4 py-4 md:gap-5 md:py-5 lg:grid-cols-2">
    <div className="flex flex-col gap-4 md:gap-5">
      <AccountCardSkeleton />
      <LeaderboardJoinCardSkeleton />
      <LinkedProvidersCardSkeleton />
      <AccountDataSkeleton />
    </div>
    <div className="flex flex-col gap-4 md:gap-5">
      <EmailCardSkeleton />
      <PasswordCardSkeleton />
    </div>
  </div>
);

export default SettingsPage;
