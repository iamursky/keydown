import type { TSessionStats } from "@/types/stats";

import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/constants/queryKeys";
import { useAuth } from "@/contexts/auth";
import { logError } from "@/utils/logError";

import { apiFetch } from "./apiFetch";

interface IGetSessionsByDateRangeData {
  startDate: string;
  endDate: string;
}

export async function getSessionsByDateRange(
  data: IGetSessionsByDateRangeData,
): Promise<TSessionStats[]> {
  try {
    return await apiFetch<TSessionStats[]>(
      `/sessions?startDate=${data.startDate}&endDate=${data.endDate}`,
    );
  } catch (error) {
    if (error instanceof Error) {
      logError({
        error: {
          message: error.message,
          stack: error.stack,
        },
        context: {
          function: "getSessionsByDateRange",
          data: JSON.stringify(data),
        },
      });
    }

    throw error;
  }
}

export function useSessionsByDateRange(data: IGetSessionsByDateRangeData) {
  const { user } = useAuth();

  return useQuery({
    enabled: !!user,
    queryKey: queryKeys.sessionsByDateRange(data.startDate, data.endDate),
    queryFn: () => {
      if (!user) return null;
      return getSessionsByDateRange(data);
    },
  });
}
