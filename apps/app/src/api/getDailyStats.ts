import type { TDailyStats } from "@/types/stats";

import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/constants/queryKeys";
import { useAuth } from "@/contexts/auth";
import { logError } from "@/utils/logError";

import { apiFetch } from "./apiFetch";

interface IGetDailyStatsData {
  startDate: string;
  endDate: string;
}

export async function getDailyStats(
  uid: string,
  data: IGetDailyStatsData,
): Promise<TDailyStats[]> {
  try {
    return await apiFetch<TDailyStats[]>(
      `/stats/daily?startDate=${data.startDate}&endDate=${data.endDate}`,
    );
  } catch (error) {
    if (error instanceof Error) {
      logError({
        error: {
          message: error.message,
          stack: error.stack,
        },
        context: {
          function: "getDailyStats",
          data: JSON.stringify(data),
          uid,
        },
      });
    }

    throw error;
  }
}

export function useDailyStats(data: IGetDailyStatsData) {
  const { user } = useAuth();

  return useQuery({
    enabled: !!user,
    queryKey: queryKeys.dailyStats(data.startDate, data.endDate),
    queryFn: () => {
      if (!user) return null;
      return getDailyStats(user.uid, data);
    },
  });
}
