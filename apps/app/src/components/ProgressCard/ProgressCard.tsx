"use client";

import type { IDropdownItem } from "@/components/Dropdown";
import type { TStatsPeriod } from "@/contexts/stats";
import type { FC, ReactNode } from "react";

import { IconChartBar } from "@tabler/icons-react";

import { Card } from "@/components/Card";
import { Dropdown } from "@/components/Dropdown";

interface IProgressCardProps {
  period: TStatsPeriod;
  onPeriodChange: (period: TStatsPeriod) => void;
  children: ReactNode;
}

export const ProgressCard: FC<IProgressCardProps> = ({
  period,
  onPeriodChange,
  children,
}) => {
  const periods: IDropdownItem[] = PERIOD_OPTIONS;

  const label = PERIOD_OPTIONS.find((p) => p.value === period)?.label ?? "Weekly";

  function handlePeriodSelect(value: string) {
    onPeriodChange(value as TStatsPeriod);
  }

  return (
    <Card
      icon={IconChartBar}
      title={
        <div className="flex items-center gap-1">
          <Dropdown
            trigger={label}
            triggerClassName="text-primary flex cursor-pointer items-center uppercase underline decoration-dashed underline-offset-4 hover:opacity-80"
            items={periods}
            activeValue={period}
            onSelect={handlePeriodSelect}
            className="w-fit min-w-28"
          />
          <span>progress</span>
        </div>
      }
    >
      {children}
    </Card>
  );
};

const PERIOD_OPTIONS: { value: string; label: string }[] = [
  { value: "week", label: "Weekly" },
  { value: "month", label: "Monthly" },
  { value: "year", label: "Yearly" },
];
