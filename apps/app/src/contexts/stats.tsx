"use client";

import type { Dispatch, FC, PropsWithChildren, SetStateAction } from "react";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { getDailyStats } from "@/api/getDailyStats";
import { queryKeys } from "@/constants/queryKeys";
import { useAuth } from "@/contexts/auth";
import { periodDateRange } from "@/utils/periodDateRange";

export type TStatsPeriod = "week" | "month" | "year";

interface IStatsContext {
  period: TStatsPeriod;
  setPeriod: Dispatch<SetStateAction<TStatsPeriod>>;
  startDate: string;
  endDate: string;
}

const StatsContext = createContext<IStatsContext | null>(null);

interface IStatsProviderProps extends PropsWithChildren {
  initialPeriod?: TStatsPeriod;
}

export const StatsProvider: FC<IStatsProviderProps> = ({
  initialPeriod = "week",
  children,
}) => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [period, setPeriod] = useState<TStatsPeriod>(initialPeriod);
  const [startDate, endDate] = useMemo(() => periodDateRange(period), [period]);

  useEffect(() => {
    if (!user) return;

    for (const p of ["month", "year"] as TStatsPeriod[]) {
      const [startDate, endDate] = periodDateRange(p);
      queryClient.prefetchQuery({
        queryKey: queryKeys.dailyStats(startDate, endDate),
        queryFn: () => getDailyStats(user.uid, { startDate, endDate }),
      });
    }
  }, [user, queryClient]);

  const value = useMemo(
    () => ({ period, setPeriod, startDate, endDate }),
    [period, startDate, endDate],
  );

  return <StatsContext.Provider value={value}>{children}</StatsContext.Provider>;
};

export function useStats(): IStatsContext {
  const ctx = useContext(StatsContext);
  if (!ctx) throw new Error("useStats must be used within StatsProvider");
  return ctx;
}
