import type { TStatsPeriod } from "@/contexts/stats";

/** Returns the first and the last day of the period that ends today. */
export function periodDateRange(
  period: TStatsPeriod,
  today: string,
): [startDate: string, endDate: string] {
  const start = new Date(today);
  start.setUTCDate(start.getUTCDate() - (PERIOD_DAYS[period] - 1));

  return [start.toISOString().slice(0, 10), today];
}

const PERIOD_DAYS: Record<TStatsPeriod, number> = {
  week: 7,
  month: 30,
  year: 365,
};
