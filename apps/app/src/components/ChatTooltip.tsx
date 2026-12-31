import type { PropsWithChildren } from "react";
import type { TooltipContentProps } from "recharts";

type TValueType = number | string | ReadonlyArray<number | string>;

type TNameType = number | string;

export type TChartTooltipProps<
  TValue extends TValueType = TValueType,
  TName extends TNameType = TNameType,
> = PropsWithChildren<TooltipContentProps<TValue, TName>>;

export function ChartTooltip<
  TValue extends TValueType = TValueType,
  TName extends TNameType = TNameType,
>({ label, children }: TChartTooltipProps<TValue, TName>) {
  return (
    <div className="border-base-content/30 bg-base-300 text-base-content/65 flex flex-col gap-1 rounded-lg border px-3 py-2 text-xs shadow-lg">
      <p className="text-base-content font-semibold">{label}</p>
      {children}
    </div>
  );
}
