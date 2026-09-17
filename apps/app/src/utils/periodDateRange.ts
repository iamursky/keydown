import type { TStatsPeriod } from "@/contexts/stats";

const PERIOD_DAYS: Record<TStatsPeriod, number> = {
  week: 7,
  month: 30,
  year: 365,
};

export function periodDateRange(
  period: TStatsPeriod,
): [startDate: string, endDate: string] {
  const end = new Date();
  end.setUTCHours(0, 0, 0, 0);

  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - (PERIOD_DAYS[period] - 1));

  return [start.toISOString().slice(0, 10), end.toISOString().slice(0, 10)];
}
