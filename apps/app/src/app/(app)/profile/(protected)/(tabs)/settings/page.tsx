import type { TUserProfile } from "@/types/profile";
import type { IAuthUser } from "@keydown/schemas";
import type { NextPage } from "next";

import { dehydrate, HydrationBoundary } from "@tanstack/react-query";

import { getServerAuthUser } from "@/api/getServerAuthUser";
import { serverApiFetch } from "@/api/serverApiFetch";
import { queryKeys } from "@/constants/queryKeys";
import { LeaderboardJoinCard } from "@/containers/LeaderboardJoinCard";
import { getQueryClient } from "@/utils/getQueryClient";

import { AccountCard } from "./AccountCard";
import { AccountDataCard } from "./AccountDataCard";
import { EmailCard } from "./EmailCard";
import { LinkedProvidersCard } from "./LinkedProvidersCard";
import { PasswordCard } from "./PasswordCard";

const SettingsPage: NextPage = async () => {
  /* undefined = API unreachable: seed nothing, the client refetches. */
  let user: IAuthUser | null | undefined;

  try {
    user = await getServerAuthUser();
  } catch {
    user = undefined;
  }

  const queryClient = getQueryClient();

  if (user !== undefined) {
    queryClient.setQueryData(queryKeys.authUser(), { user });
  }

  if (user) {
    await queryClient.prefetchQuery({
      queryKey: queryKeys.userProfile(),
      queryFn: () => serverApiFetch<TUserProfile>("/profile"),
    });
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <div className="grid grid-cols-1 gap-4 py-4 md:gap-5 md:py-5 lg:grid-cols-2">
        <div className="flex flex-col gap-4 md:gap-5">
          <AccountCard />
          <LeaderboardJoinCard />
          <LinkedProvidersCard />
          <AccountDataCard />
        </div>
        <div className="flex flex-col gap-4 md:gap-5">
          <EmailCard />
          <PasswordCard />
        </div>
      </div>
    </HydrationBoundary>
  );
};

export default SettingsPage;
