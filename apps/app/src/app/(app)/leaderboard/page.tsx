import type { TUserProfile } from "@/types/profile";
import type {
  IAuthUser,
  ILeaderboardMeResponse,
  ILeaderboardResponse,
} from "@keydown/schemas";
import type { Metadata, NextPage } from "next";

import { dehydrate, HydrationBoundary } from "@tanstack/react-query";

import { getServerAuthUser } from "@/api/getServerAuthUser";
import { serverApiFetch } from "@/api/serverApiFetch";
import { SITE_URL } from "@/constants/links";
import { queryKeys } from "@/constants/queryKeys";
import { LeaderboardCard } from "@/containers/LeaderboardCard";
import { LeaderboardJoinCard } from "@/containers/LeaderboardJoinCard";
import { getQueryClient } from "@/utils/getQueryClient";

export const metadata: Metadata = {
  title: "Typing leaderboard: most improved this week — KeyDown",
  description:
    "A weekly typing leaderboard that ranks improvement, not raw speed. Compete with your own typing speed of the last four weeks.",
  alternates: {
    canonical: `${SITE_URL}/leaderboard`,
  },
};

const LeaderboardPage: NextPage = async () => {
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

  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: queryKeys.leaderboard(),
      queryFn: () => serverApiFetch<ILeaderboardResponse>("/leaderboard"),
    }),
    user &&
      queryClient.prefetchQuery({
        queryKey: queryKeys.userProfile(),
        queryFn: () => serverApiFetch<TUserProfile>("/profile"),
      }),
    user &&
      queryClient.prefetchQuery({
        queryKey: queryKeys.leaderboardMe(),
        queryFn: () => serverApiFetch<ILeaderboardMeResponse>("/leaderboard/me"),
      }),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <LeaderboardCard />
      <LeaderboardJoinCard />
    </HydrationBoundary>
  );
};

export default LeaderboardPage;
