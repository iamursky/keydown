import type { TUserProfile } from "@/types/profile";
import type { TDailyStats, TSessionStats } from "@/types/stats";
import type { IAuthUser } from "@keydown/schemas";
import type { NextPage } from "next";

import { dehydrate, HydrationBoundary } from "@tanstack/react-query";

import { getServerAuthUser } from "@/api/getServerAuthUser";
import { serverApiFetch } from "@/api/serverApiFetch";
import { queryKeys } from "@/constants/queryKeys";
import { StatsProvider } from "@/contexts/stats";
import { getQueryClient } from "@/utils/getQueryClient";
import { periodDateRange } from "@/utils/periodDateRange";

import { CSRStatisticsPage } from "./page.client";

const StatisticsPage: NextPage = async () => {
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
    const [startDate, endDate] = periodDateRange(
      "week",
      new Date().toISOString().slice(0, 10),
    );

    await Promise.all([
      queryClient.prefetchQuery({
        queryKey: queryKeys.userProfile(),
        queryFn: () => serverApiFetch<TUserProfile>("/profile"),
      }),
      queryClient.prefetchQuery({
        queryKey: queryKeys.dailyStats(startDate, endDate),
        queryFn: () =>
          serverApiFetch<TDailyStats[]>(
            `/stats/daily?startDate=${startDate}&endDate=${endDate}`,
          ),
      }),
      queryClient.prefetchQuery({
        queryKey: queryKeys.sessionsByDateRange(startDate, endDate),
        queryFn: () =>
          serverApiFetch<TSessionStats[]>(
            `/sessions?startDate=${startDate}&endDate=${endDate}`,
          ),
      }),
    ]);
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <StatsProvider initialPeriod="week">
        <CSRStatisticsPage />
      </StatsProvider>
    </HydrationBoundary>
  );
};

export default StatisticsPage;
